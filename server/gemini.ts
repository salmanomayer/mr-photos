import * as fs from "fs";
import { GoogleGenAI } from "@google/genai";

// DON'T DELETE THIS COMMENT
// Using Gemini AI for image analysis - blueprint:javascript_gemini

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ImageAnalysisResult {
  labels: { label: string; confidence: number }[];
  description: string;
  suggestedCategory: string;
  extractedText: string;
  colors: string[];
  objects: string[];
}

export async function analyzeImage(imagePath: string): Promise<ImageAnalysisResult> {
  try {
    const imageBytes = fs.readFileSync(imagePath);
    const mimeType = imagePath.endsWith('.png') ? 'image/png' : 'image/jpeg';

    const systemPrompt = `You are an expert image analyzer. Analyze this image and provide detailed information in JSON format.
    
Provide the following information:
1. labels: An array of objects with 'label' (descriptive tag) and 'confidence' (0-1 score)
2. description: A detailed description of the image
3. suggestedCategory: One of these categories that best fits: Nature, Urban, Wildlife, Portrait, Travel, Food, Architecture, Abstract, Macro, Sports, Events, Other
4. extractedText: Any text visible in the image (OCR)
5. colors: Main colors in the image (as an array of color names)
6. objects: Main objects/subjects detected in the image

Respond with JSON only in this exact format:
{
  "labels": [{"label": "string", "confidence": 0.95}],
  "description": "string",
  "suggestedCategory": "string",
  "extractedText": "string",
  "colors": ["string"],
  "objects": ["string"]
}`;

    const contents = [
      {
        inlineData: {
          data: imageBytes.toString("base64"),
          mimeType: mimeType,
        },
      },
      systemPrompt,
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: contents,
      config: {
        responseMimeType: "application/json",
      },
    });

    const rawJson = response.text;
    
    if (rawJson) {
      const data: ImageAnalysisResult = JSON.parse(rawJson);
      return data;
    } else {
      throw new Error("Empty response from Gemini");
    }
  } catch (error) {
    console.error("Image analysis error:", error);
    return {
      labels: [{ label: "unanalyzed", confidence: 0.5 }],
      description: "Unable to analyze image",
      suggestedCategory: "Other",
      extractedText: "",
      colors: [],
      objects: [],
    };
  }
}

export async function analyzeImageBuffer(buffer: Buffer, mimeType: string): Promise<ImageAnalysisResult> {
  try {
    const systemPrompt = `You are an expert image analyzer. Analyze this image and provide detailed information in JSON format.
    
Provide the following information:
1. labels: An array of objects with 'label' (descriptive tag) and 'confidence' (0-1 score). Include at least 5 labels.
2. description: A detailed description of the image
3. suggestedCategory: One of these categories that best fits: Nature, Urban, Wildlife, Portrait, Travel, Food, Architecture, Abstract, Macro, Sports, Events, Other
4. extractedText: Any text visible in the image (OCR). If no text, return empty string.
5. colors: Main colors in the image (as an array of color names)
6. objects: Main objects/subjects detected in the image

Respond with JSON only in this exact format:
{
  "labels": [{"label": "string", "confidence": 0.95}],
  "description": "string",
  "suggestedCategory": "string",
  "extractedText": "string",
  "colors": ["string"],
  "objects": ["string"]
}`;

    const contents = [
      {
        inlineData: {
          data: buffer.toString("base64"),
          mimeType: mimeType,
        },
      },
      systemPrompt,
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: contents,
      config: {
        responseMimeType: "application/json",
      },
    });

    const rawJson = response.text;
    
    if (rawJson) {
      const data: ImageAnalysisResult = JSON.parse(rawJson);
      return data;
    } else {
      throw new Error("Empty response from Gemini");
    }
  } catch (error) {
    console.error("Image analysis error:", error);
    return {
      labels: [{ label: "unanalyzed", confidence: 0.5 }],
      description: "Unable to analyze image",
      suggestedCategory: "Other",
      extractedText: "",
      colors: [],
      objects: [],
    };
  }
}
