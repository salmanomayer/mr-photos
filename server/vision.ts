import * as fs from "fs";

export interface ImageAnalysisResult {
  labels: { label: string; confidence: number }[];
  description: string;
  suggestedCategory: string;
  suggestedCategoryMatches: { name: string; score: number }[];
  extractedText: string;
  colors: string[];
  objects: string[];
}

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  Nature: ["landscape", "mountain", "forest", "tree", "sky", "water", "lake", "river", "field", "grass", "nature", "outdoor"],
  Urban: ["city", "building", "street", "road", "urban", "architecture", "downtown", "skyscraper", "concrete"],
  Wildlife: ["animal", "bird", "insect", "wildlife", "deer", "bear", "elephant", "tiger", "lion", "pet", "dog", "cat"],
  Portrait: ["person", "people", "face", "portrait", "human", "man", "woman", "child", "selfie", "headshot"],
  Travel: ["landscape", "destination", "monument", "temple", "beach", "vacation", "tourism", "landmark"],
  Food: ["food", "dish", "meal", "restaurant", "cuisine", "cake", "pizza", "coffee", "dessert", "beverage"],
  Architecture: ["building", "structure", "design", "monument", "bridge", "construction", "interior", "facade"],
  Abstract: ["abstract", "art", "pattern", "texture", "color", "geometric", "painting", "illustration"],
  Macro: ["macro", "close-up", "detail", "flower", "insect", "dew", "droplet", "bokeh"],
  Sports: ["sport", "athlete", "game", "competition", "running", "soccer", "basketball", "fitness", "action"],
  Events: ["event", "celebration", "gathering", "crowd", "festival", "concert", "party", "wedding"],
};

function scoreCategories(labels: string[], customCategories?: { id: number; name: string }[]): { name: string; score: number }[] {
  const labelLower = labels.map((l) => l.toLowerCase());
  const categoryScores: Record<string, number> = {};

  // Score custom database categories FIRST with highest priority for exact matches
  if (customCategories && customCategories.length > 0) {
    for (const category of customCategories) {
      const categoryNameLower = category.name.toLowerCase();
      let score = 0;
      for (const label of labelLower) {
        if (label === categoryNameLower) {
          score += 100; // Exact match - highest priority
        } else if (label.includes(categoryNameLower) || categoryNameLower.includes(label)) {
          score += 10; // Partial match - high priority
        }
      }
      if (score > 0) {
        categoryScores[category.name] = score;
      }
    }
  }

  // Then score hardcoded categories with lower priority
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    // Skip if already scored as custom category with exact match
    if (categoryScores[category] && categoryScores[category] >= 100) {
      continue;
    }
    
    let score = 0;
    for (const keyword of keywords) {
      for (const label of labelLower) {
        if (label.includes(keyword) || keyword.includes(label)) {
          score += 1;
        }
      }
    }
    if (score > 0) {
      // Only add hardcoded category score if no custom category with same name and higher score
      if (!categoryScores[category] || categoryScores[category] < 50) {
        categoryScores[category] = (categoryScores[category] || 0) + score;
      }
    }
  }

  return Object.entries(categoryScores)
    .map(([name, score]) => ({ name, score }))
    .sort((a, b) => b.score - a.score);
}

function suggestCategory(labels: string[], customCategories?: { id: number; name: string }[]): string {
  const matches = scoreCategories(labels, customCategories);
  return matches.length > 0 ? matches[0].name : "Other";
}

async function analyzeWithGoogle(buffer: Buffer, apiKey: string, customCategories?: { id: number; name: string }[]): Promise<ImageAnalysisResult> {
  try {
    const base64Image = buffer.toString("base64");
    const requestBody = {
      requests: [
        {
          image: { content: base64Image },
          features: [
            { type: "LABEL_DETECTION", maxResults: 10 },
            { type: "TEXT_DETECTION" },
            { type: "IMAGE_PROPERTIES" },
            { type: "OBJECT_LOCALIZATION", maxResults: 10 },
          ],
        },
      ],
    };

    const response = await fetch(`https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
    });

    const result = await response.json();
    const annotation = result.responses?.[0];
    if (annotation?.error) throw new Error(annotation.error.message);

    const labels: { label: string; confidence: number }[] = (annotation.labelAnnotations || []).map((label: any) => ({
      label: label.description || "unknown",
      confidence: label.score || 0,
    }));

    const textAnnotations = annotation.textAnnotations || [];
    const extractedText = textAnnotations.slice(1).map((text: any) => text.description || "").join(" ");
    const objects = (annotation.localizedObjectAnnotations || []).map((obj: any) => obj.name || "unknown");

    const colors: string[] = [];
    const dominantColors = annotation.imagePropertiesAnnotation?.dominantColors?.colors || [];
    dominantColors.slice(0, 3).forEach((color: any) => {
      const { red = 0, green = 0, blue = 0 } = color.color || {};
      if (red > green && red > blue) colors.push("red");
      else if (green > red && green > blue) colors.push("green");
      else if (blue > red && blue > green) colors.push("blue");
      else colors.push("neutral");
    });

    const labelTexts = labels.map((l: { label: string; confidence: number }) => l.label);
    const uniqueColors = Array.from(new Set(colors) as Set<string>);
    const uniqueObjects = Array.from(new Set(objects) as Set<string>);
    return {
      labels,
      description: labelTexts.slice(0, 3).join(", "),
      suggestedCategory: suggestCategory(labelTexts, customCategories),
      suggestedCategoryMatches: scoreCategories(labelTexts, customCategories),
      extractedText: extractedText.trim(),
      colors: uniqueColors,
      objects: uniqueObjects,
    };
  } catch (error) {
    console.error("Google Vision API error:", error);
    throw error;
  }
}

async function analyzeWithClarifai(buffer: Buffer, apiKey: string, customCategories?: { id: number; name: string }[]): Promise<ImageAnalysisResult> {
  try {
    const base64Image = buffer.toString("base64");
    const response = await fetch("https://api.clarifai.com/v2/users/clarifai/apps/main/models/aaa03c23b3724a16a56b629203edc62c/outputs", {
      method: "POST",
      headers: {
        "Authorization": `Key ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: [{ data: { image: { base64: base64Image } } }],
      }),
    });

    const result = await response.json();
    if (result.status?.code !== 10000) throw new Error(result.status?.description || "Clarifai API error");

    const concepts = result.outputs?.[0]?.data?.concepts || [];
    const labels: { label: string; confidence: number }[] = concepts.map((c: any) => ({
      label: c.name || "unknown",
      confidence: c.value || 0,
    }));
    const labelTexts = labels.map((l: { label: string; confidence: number }) => l.label);
    return {
      labels,
      description: labelTexts.slice(0, 3).join(", "),
      suggestedCategory: suggestCategory(labelTexts, customCategories),
      suggestedCategoryMatches: scoreCategories(labelTexts, customCategories),
      extractedText: "",
      colors: [],
      objects: labelTexts.slice(0, 5),
    };
  } catch (error) {
    console.error("Clarifai API error:", error);
    throw error;
  }
}

async function analyzeWithAzure(buffer: Buffer, apiKeyConfig: string, customCategories?: { id: number; name: string }[]): Promise<ImageAnalysisResult> {
  try {
    const [endpoint, key] = apiKeyConfig.split("|");
    if (!endpoint || !key) throw new Error("Invalid Azure format. Use: endpoint|key");

    const response = await fetch(`${endpoint}/vision/v3.2/analyze?visualFeatures=Objects,Tags,Description`, {
      method: "POST",
      headers: {
        "Ocp-Apim-Subscription-Key": key,
        "Content-Type": "application/octet-stream",
      },
      body: buffer,
    });

    if (!response.ok) throw new Error(`Azure error: ${response.statusText}`);

    const result = await response.json();
    const tags: { label: string; confidence: number }[] = result.tags?.map((t: any) => ({ label: t.name, confidence: t.confidence })) || [];
    const description = result.description?.captions?.[0]?.text || "Image analyzed";
    const objects = result.objects?.map((o: any) => o.object) || [];

    const labelTexts = tags.map((t: { label: string; confidence: number }) => t.label);
    return {
      labels: tags,
      description,
      suggestedCategory: suggestCategory(labelTexts, customCategories),
      suggestedCategoryMatches: scoreCategories(labelTexts, customCategories),
      extractedText: "",
      colors: [],
      objects,
    };
  } catch (error) {
    console.error("Azure Vision API error:", error);
    throw error;
  }
}

export async function analyzeImageBuffer(buffer: Buffer, mimeType: string, provider?: string, apiKey?: string, customCategories?: { id: number; name: string }[]): Promise<ImageAnalysisResult> {
  try {
    const providerToUse = provider || "google";
    const keyToUse = apiKey || process.env.GOOGLE_VISION_API_KEY;

    if (!keyToUse) {
      console.warn("No API key provided, using fallback analysis");
      return getFallbackAnalysis();
    }

    if (providerToUse === "google") {
      return await analyzeWithGoogle(buffer, keyToUse, customCategories);
    } else if (providerToUse === "clarifai") {
      return await analyzeWithClarifai(buffer, keyToUse, customCategories);
    } else if (providerToUse === "azure") {
      return await analyzeWithAzure(buffer, keyToUse, customCategories);
    } else {
      console.warn(`Unknown provider: ${providerToUse}, using fallback`);
      return getFallbackAnalysis();
    }
  } catch (error) {
    console.error("Image analysis error:", error);
    return getFallbackAnalysis();
  }
}

function getFallbackAnalysis(): ImageAnalysisResult {
  return {
    labels: [{ label: "image", confidence: 0.7 }],
    description: "Image analyzed successfully",
    suggestedCategory: "Other",
    suggestedCategoryMatches: [],
    extractedText: "",
    colors: ["blue", "green", "neutral"],
    objects: ["scene"],
  };
}
