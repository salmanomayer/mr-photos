import type { Express, Request, Response } from "express";
import express from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs";
import exifr from "exifr";
import { storage } from "./storage";
import { sessionMiddleware, requireAuth, getCurrentUser } from "./auth";
import { analyzeImageBuffer } from "./vision";
import { loginSchema, insertCategorySchema, profileUpdateSchema, insertApiSettingsSchema, insertBannerSchema, signupSchema } from "@shared/schema";
import { z } from "zod";

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    },
  }),
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only JPEG, PNG, GIF and WebP are allowed."));
    }
  },
  limits: {
    fileSize: 20 * 1024 * 1024, // 20MB limit
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  app.use(sessionMiddleware);

  app.use("/uploads", (req, res, next) => {
    res.setHeader("Cache-Control", "public, max-age=31536000");
    next();
  }, express.static(uploadDir));

  const loginAttempts = new Map<string, { count: number; lastAttempt: number }>();
  function isRateLimited(ip: string) {
    const now = Date.now();
    const record = loginAttempts.get(ip);
    if (!record) return false;
    if (now - record.lastAttempt > 15 * 60 * 1000) {
      loginAttempts.delete(ip);
      return false;
    }
    return record.count >= 10;
  }
  function recordAttempt(ip: string, success: boolean) {
    const now = Date.now();
    const record = loginAttempts.get(ip) || { count: 0, lastAttempt: now };
    if (!success) {
      record.count += 1;
      record.lastAttempt = now;
      loginAttempts.set(ip, record);
    } else {
      loginAttempts.delete(ip);
    }
  }

  // Auth routes
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const ip = req.headers["x-forwarded-for"]?.toString().split(",")[0] || req.socket.remoteAddress || "unknown";
      if (process.env.DISABLE_AUTH !== "true" && isRateLimited(ip)) {
        return res.status(429).json({ error: "Too many attempts. Try again later." });
      }
      const { email, password } = loginSchema.parse(req.body);
      const user = await storage.validatePassword(email, password);
      
      if (!user) {
        recordAttempt(ip, false);
        return res.status(401).json({ error: "Invalid email or password" });
      }

      req.session.userId = user.id;
      req.session.userEmail = user.email;
      req.session.userName = user.name;

      recordAttempt(ip, true);
      res.json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.post("/api/auth/signup", async (req: Request, res: Response) => {
    try {
      const data = signupSchema.parse(req.body);
      const existing = await storage.getUserByEmail(data.email);
      if (existing) {
        return res.status(400).json({ error: "Email already in use" });
      }
      const user = await storage.createUser({ email: data.email, password: data.password, name: data.name });
      req.session.userId = user.id;
      req.session.userEmail = user.email;
      req.session.userName = user.name;
      res.status(201).json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Signup error:", error);
      res.status(500).json({ error: "Signup failed" });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      res.clearCookie("connect.sid");
      res.json({ success: true });
    });
  });

  app.get("/api/auth/me", (req: Request, res: Response) => {
    if (process.env.DISABLE_AUTH === "true") {
      return res.json({ user: { id: 0, email: "demo@local", name: "Demo User" } });
    }
    const user = getCurrentUser(req);
    if (!user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    res.json({ user });
  });

  app.put("/api/auth/profile", requireAuth, async (req: Request, res: Response) => {
    try {
      const user = getCurrentUser(req);
      if (!user) return res.status(401).json({ error: "Not authenticated" });

      const data = profileUpdateSchema.parse(req.body);

      // Verify current password
      if (!user.email) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const validUser = await storage.validatePassword(user.email, data.currentPassword);
      if (!validUser) {
        return res.status(401).json({ error: "Current password is incorrect" });
      }

      // Check if new email already exists (if changing email)
      if (data.email !== user.email) {
        const existingUser = await storage.getUserByEmail(data.email);
        if (existingUser) {
          return res.status(400).json({ error: "Email already in use" });
        }
      }

      const updateData = {
        name: data.name,
        email: data.email,
        password: data.newPassword ? data.newPassword : undefined,
      };

      const updated = await storage.updateUser(user.id, updateData);
      if (!updated) {
        return res.status(500).json({ error: "Failed to update profile" });
      }

      // Update session with new email/name
      req.session.userEmail = updated.email;
      req.session.userName = updated.name;

      res.json({
        user: {
          id: updated.id,
          email: updated.email,
          name: updated.name,
          role: updated.role,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Update profile error:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  // Users CRUD (admin)
  app.get("/api/users", requireAuth, async (req: Request, res: Response) => {
    try {
      const usersList = await storage.getUsers();
      res.json(usersList.map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role })));
    } catch (error) {
      console.error("Get users error:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.post("/api/users", requireAuth, async (req: Request, res: Response) => {
    try {
      const data = signupSchema.parse(req.body);
      const existing = await storage.getUserByEmail(data.email);
      if (existing) {
        return res.status(400).json({ error: "Email already in use" });
      }
      const user = await storage.createUser({ email: data.email, password: data.password, name: data.name });
      res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Create user error:", error);
      res.status(500).json({ error: "Failed to create user" });
    }
  });

  app.put("/api/users/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const bodySchema = z.object({
        name: z.string().min(1).optional(),
        email: z.string().email().optional(),
        password: z.string().min(6).optional(),
      });
      const data = bodySchema.parse(req.body);

      if (data.email) {
        const existing = await storage.getUserByEmail(data.email);
        if (existing && existing.id !== id) {
          return res.status(400).json({ error: "Email already in use" });
        }
      }

      const updated = await storage.updateUser(id, data);
      if (!updated) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json({ id: updated.id, name: updated.name, email: updated.email, role: updated.role });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Update user error:", error);
      res.status(500).json({ error: "Failed to update user" });
    }
  });

  app.delete("/api/users/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteUser(id);
      if (!deleted) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Delete user error:", error);
      res.status(500).json({ error: "Failed to delete user" });
    }
  });

  // Category routes
  app.get("/api/categories", async (req: Request, res: Response) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      console.error("Get categories error:", error);
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  app.post("/api/categories", requireAuth, async (req: Request, res: Response) => {
    try {
      const data = insertCategorySchema.parse(req.body);
      const existing = await storage.getCategoryByName(data.name);
      if (existing) {
        return res.status(400).json({ error: "Category already exists" });
      }
      const category = await storage.createCategory(data);
      res.status(201).json(category);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Create category error:", error);
      res.status(500).json({ error: "Failed to create category" });
    }
  });

  app.put("/api/categories/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const category = await storage.updateCategory(id, req.body);
      if (!category) {
        return res.status(404).json({ error: "Category not found" });
      }
      res.json(category);
    } catch (error) {
      console.error("Update category error:", error);
      res.status(500).json({ error: "Failed to update category" });
    }
  });

  app.delete("/api/categories/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteCategory(id);
      if (!deleted) {
        return res.status(404).json({ error: "Category not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Delete category error:", error);
      res.status(500).json({ error: "Failed to delete category" });
    }
  });

  // Image analyze route (before saving to database)
  app.post("/api/images/analyze", requireAuth, upload.single("image"), async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No image file provided" });
      }

      let user = getCurrentUser(req);
      if (!user && process.env.DISABLE_AUTH === "true") {
        const admin = await storage.getUserByEmail("admin@example.com");
        if (admin) {
          user = { id: admin.id, email: admin.email, name: admin.name } as any;
        }
      }
      if (!user) return res.status(401).json({ error: "Not authenticated" });

      const filePath = req.file.path;
      const buffer = fs.readFileSync(filePath);
      
      // Extract EXIF data
      let exifData: Record<string, any> = {};
      let dateTaken: string | undefined;
      let camera: string | undefined;
      let location: string | undefined;

      try {
        const exif = await exifr.parse(buffer);
        if (exif) {
          exifData = exif;
          if (exif.DateTimeOriginal) {
            dateTaken = new Date(exif.DateTimeOriginal).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            });
          }
          if (exif.Make && exif.Model) {
            camera = `${exif.Make} ${exif.Model}`;
          }
          if (exif.latitude && exif.longitude) {
            location = `${exif.latitude.toFixed(4)}, ${exif.longitude.toFixed(4)}`;
          }
        }
      } catch (exifError) {
        console.log("EXIF extraction failed:", exifError);
      }

      // Get active API provider for user
      const userSettings = await storage.getApiSettingsByUserId(user.id);
      const activeSetting = userSettings.find((s: any) => s.isActive);
      
      // Get all database categories for matching
      const allCategories = await storage.getCategories();
      const categoryOptions = allCategories.map((c: any) => ({ id: c.id, name: c.name }));
      
      // Analyze with active provider (or fallback to Google)
      let analysis;
      if (activeSetting) {
        analysis = await analyzeImageBuffer(buffer, req.file.mimetype, activeSetting.provider, activeSetting.apiKey, categoryOptions);
      } else {
        analysis = await analyzeImageBuffer(buffer, req.file.mimetype, undefined, undefined, categoryOptions);
      }

      // Match with database categories
      const suggestedCategoryIds: number[] = [];
      
      for (const match of analysis.suggestedCategoryMatches) {
        const category = allCategories.find(
          (c: any) => c.name.toLowerCase() === match.name.toLowerCase()
        );
        if (category) {
          suggestedCategoryIds.push(category.id);
        }
      }

      // Fallback: try to find primary category by name
      let categoryId: number | undefined;
      if (analysis.suggestedCategory) {
        let category = allCategories.find(
          (c: any) => c.name.toLowerCase() === analysis.suggestedCategory.toLowerCase()
        );
        if (!category) {
          category = await storage.createCategory({
            name: analysis.suggestedCategory,
            description: `Auto-created category for ${analysis.suggestedCategory} images`,
          });
        }
        categoryId = category.id;
        if (!suggestedCategoryIds.includes(categoryId)) {
          suggestedCategoryIds.unshift(categoryId);
        }
      }

      res.json({
        tempFile: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
        analysis,
        exifData,
        dateTaken,
        camera,
        location,
        categoryId,
        suggestedCategory: analysis.suggestedCategory,
        suggestedCategoryIds,
      });
    } catch (error) {
      console.error("Image analyze error:", error);
      res.status(500).json({ error: "Failed to analyze image" });
    }
  });

  // Save analyzed image to database
  app.post("/api/images", requireAuth, async (req: Request, res: Response) => {
    try {
      const user = getCurrentUser(req);
      const {
        tempFile,
        originalName,
        mimeType,
        fileSize,
        title,
        description,
        categoryId,
        categoryIds,
        aiLabels,
        aiDescription,
        extractedText,
        exifData,
        location,
        dateTaken,
        camera,
        width,
        height,
        isPublished,
      } = req.body;

      const finalCategoryIds = categoryIds && categoryIds.length > 0 
        ? categoryIds 
        : (categoryId ? [categoryId] : []);

      const image = await storage.createImage({
        filename: tempFile,
        originalName,
        title: title || originalName,
        description: description || aiDescription,
        categoryIds: finalCategoryIds,
        aiLabels: aiLabels || [],
        aiDescription,
        extractedText,
        exifData: exifData || {},
        location,
        dateTaken,
        camera,
        width,
        height,
        fileSize,
        mimeType,
        isPublished: isPublished || false,
        uploadedBy: user?.id,
      });

      res.status(201).json(image);
    } catch (error) {
      console.error("Save image error:", error);
      res.status(500).json({ error: "Failed to save image" });
    }
  });

  // Get all images (admin)
  app.get("/api/images", requireAuth, async (req: Request, res: Response) => {
    try {
      const images = await storage.getImages();
      res.json(images);
    } catch (error) {
      console.error("Get images error:", error);
      res.status(500).json({ error: "Failed to fetch images" });
    }
  });

  // Get published images (public gallery)
  app.get("/api/gallery/images", async (req: Request, res: Response) => {
    try {
      const images = await storage.getPublishedImages();
      res.json(images);
    } catch (error) {
      console.error("Get gallery images error:", error);
      res.status(500).json({ error: "Failed to fetch images" });
    }
  });

  // Get single image
  app.get("/api/images/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const image = await storage.getImage(id);
      if (!image) {
        return res.status(404).json({ error: "Image not found" });
      }
      res.json(image);
    } catch (error) {
      console.error("Get image error:", error);
      res.status(500).json({ error: "Failed to fetch image" });
    }
  });

  // Update image (change category, publish status, etc.)
  app.put("/api/images/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const image = await storage.updateImage(id, req.body);
      if (!image) {
        return res.status(404).json({ error: "Image not found" });
      }
      res.json(image);
    } catch (error) {
      console.error("Update image error:", error);
      res.status(500).json({ error: "Failed to update image" });
    }
  });

  // Delete image
  app.delete("/api/images/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const image = await storage.getImage(id);
      if (image) {
        const filePath = path.join(uploadDir, image.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
      const deleted = await storage.deleteImage(id);
      if (!deleted) {
        return res.status(404).json({ error: "Image not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Delete image error:", error);
      res.status(500).json({ error: "Failed to delete image" });
    }
  });

  // API Settings routes
  app.get("/api/settings", requireAuth, async (req: Request, res: Response) => {
    try {
      let user = getCurrentUser(req);
      if (!user && process.env.DISABLE_AUTH === "true") {
        const admin = await storage.getUserByEmail("admin@example.com");
        if (admin) {
          user = { id: admin.id, email: admin.email, name: admin.name } as any;
        }
      }
      if (!user) return res.status(401).json({ error: "Not authenticated" });
      
      const settings = await storage.getApiSettingsByUserId(user.id);
      res.json(settings);
    } catch (error) {
      console.error("Get API settings error:", error);
      res.status(500).json({ error: "Failed to fetch API settings" });
    }
  });

  app.post("/api/settings", requireAuth, async (req: Request, res: Response) => {
    try {
      let user = getCurrentUser(req);
      if (!user && process.env.DISABLE_AUTH === "true") {
        const admin = await storage.getUserByEmail("admin@example.com");
        if (admin) {
          user = { id: admin.id, email: admin.email, name: admin.name } as any;
        }
      }
      if (!user) return res.status(401).json({ error: "Not authenticated" });

      const data = insertApiSettingsSchema.parse({
        ...req.body,
        userId: user.id,
      });

      const setting = await storage.createApiSettings(data);
      res.status(201).json(setting);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Create API settings error:", error);
      res.status(500).json({ error: "Failed to create API settings" });
    }
  });

  app.put("/api/settings/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      let user = getCurrentUser(req);
      if (!user && process.env.DISABLE_AUTH === "true") {
        const admin = await storage.getUserByEmail("admin@example.com");
        if (admin) {
          user = { id: admin.id, email: admin.email, name: admin.name } as any;
        }
      }
      if (!user) return res.status(401).json({ error: "Not authenticated" });

      const id = parseInt(req.params.id);
      const setting = await storage.updateApiSettings(id, req.body);
      if (!setting) {
        return res.status(404).json({ error: "API setting not found" });
      }
      res.json(setting);
    } catch (error) {
      console.error("Update API settings error:", error);
      res.status(500).json({ error: "Failed to update API settings" });
    }
  });

  app.delete("/api/settings/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteApiSettings(id);
      if (!deleted) {
        return res.status(404).json({ error: "API setting not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Delete API settings error:", error);
      res.status(500).json({ error: "Failed to delete API settings" });
    }
  });

  app.post("/api/settings/:id/activate", requireAuth, async (req: Request, res: Response) => {
    try {
      let user = getCurrentUser(req);
      if (!user && process.env.DISABLE_AUTH === "true") {
        const admin = await storage.getUserByEmail("admin@example.com");
        if (admin) {
          user = { id: admin.id, email: admin.email, name: admin.name } as any;
        }
      }
      if (!user) return res.status(401).json({ error: "Not authenticated" });

      const id = parseInt(req.params.id);
      const setting = await storage.updateApiSettings(id, {});
      if (!setting) {
        return res.status(404).json({ error: "API setting not found" });
      }

      await storage.setActiveApiProvider(user.id, setting.provider);
      res.json({ success: true });
    } catch (error) {
      console.error("Activate API settings error:", error);
      res.status(500).json({ error: "Failed to activate API settings" });
    }
  });

  // Test API Key
  app.post("/api/settings/:id/test", requireAuth, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const setting = await storage.updateApiSettings(id, {});
      if (!setting) {
        return res.status(404).json({ error: "API setting not found", success: false });
      }

      let testResult = { success: false, message: "" };

      if (setting.provider === "google") {
        try {
          const response = await fetch("https://vision.googleapis.com/v1/images:annotate?key=" + setting.apiKey, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              requests: [{
                image: { content: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==" },
                features: [{ type: "LABEL_DETECTION", maxResults: 1 }],
              }],
            }),
          });
          const data = await response.json();
          if (data.error) {
            testResult = { success: false, message: `Error: ${data.error.message}` };
          } else {
            testResult = { success: true, message: "Google Vision API is working!" };
          }
        } catch (err) {
          testResult = { success: false, message: `Connection error: ${err}` };
        }
      } else if (setting.provider === "clarifai") {
        try {
          const response = await fetch("https://api.clarifai.com/v2/users/clarifai/apps/main/models", {
            headers: {
              "Authorization": `Key ${setting.apiKey}`,
              "Content-Type": "application/json",
            },
          });
          const data = await response.json();
          if (response.ok) {
            testResult = { success: true, message: "Clarifai API is working!" };
          } else {
            testResult = { success: false, message: `Error: ${data.status?.description || "Invalid API key"}` };
          }
        } catch (err) {
          testResult = { success: false, message: `Connection error: ${err}` };
        }
      } else if (setting.provider === "azure") {
        try {
          const [endpoint, key] = setting.apiKey.split("|");
          if (!endpoint || !key) {
            testResult = { success: false, message: "Invalid Azure format. Use: endpoint|key" };
          } else {
            const response = await fetch(`${endpoint}/vision/v3.2/models`, {
              headers: { "Ocp-Apim-Subscription-Key": key },
            });
            if (response.ok) {
              testResult = { success: true, message: "Azure AI Vision is working!" };
            } else {
              testResult = { success: false, message: `Error: ${response.statusText}` };
            }
          }
        } catch (err) {
          testResult = { success: false, message: `Connection error: ${err}` };
        }
      }

      res.json(testResult);
    } catch (error) {
      console.error("Test API settings error:", error);
      res.status(500).json({ error: "Failed to test API settings", success: false });
    }
  });

  // Site settings routes
  app.get("/api/site-settings", async (req: Request, res: Response) => {
    try {
      const settings = await storage.getSiteSettings();
      res.json(settings || { siteName: "MagicGallery", footerText: "© 2024 MagicGallery" });
    } catch (error) {
      console.error("Get site settings error:", error);
      res.status(500).json({ error: "Failed to fetch site settings" });
    }
  });

  app.put("/api/site-settings", requireAuth, async (req: Request, res: Response) => {
    try {
      const { siteName, siteDescription, footerText } = req.body;
      const settings = await storage.updateSiteSettings({
        siteName,
        siteDescription,
        footerText,
      });
      res.json(settings);
    } catch (error) {
      console.error("Update site settings error:", error);
      res.status(500).json({ error: "Failed to update site settings" });
    }
  });

  app.post("/api/site-settings/logo", requireAuth, upload.single("logo"), async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }
      const settings = await storage.updateSiteSettings({
        logoFilename: req.file.filename,
      });
      res.json(settings);
    } catch (error) {
      console.error("Upload logo error:", error);
      res.status(500).json({ error: "Failed to upload logo" });
    }
  });

  // Banner routes
  app.get("/api/banners", async (req: Request, res: Response) => {
    try {
      const bannersList = await storage.getBanners();
      res.json(bannersList);
    } catch (error) {
      console.error("Get banners error:", error);
      res.status(500).json({ error: "Failed to fetch banners" });
    }
  });

  app.get("/api/banners/:id", async (req: Request, res: Response) => {
    try {
      const banner = await storage.getBanner(parseInt(req.params.id));
      if (!banner) {
        return res.status(404).json({ error: "Banner not found" });
      }
      res.json(banner);
    } catch (error) {
      console.error("Get banner error:", error);
      res.status(500).json({ error: "Failed to fetch banner" });
    }
  });

  app.post("/api/banners", requireAuth, upload.single("image"), async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No image uploaded" });
      }

      const { title, subtitle, description } = req.body;
      const banner = await storage.createBanner({
        title: title || "Untitled Banner",
        subtitle: subtitle || "",
        imageFilename: req.file.filename,
        description: description || "",
        isActive: true,
      });
      res.json(banner);
    } catch (error) {
      console.error("Create banner error:", error);
      res.status(500).json({ error: "Failed to create banner" });
    }
  });

  app.put("/api/banners/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { title, subtitle, description, isActive } = req.body;
      const banner = await storage.updateBanner(parseInt(req.params.id), {
        title,
        subtitle,
        description,
        isActive,
      });
      if (!banner) {
        return res.status(404).json({ error: "Banner not found" });
      }
      res.json(banner);
    } catch (error) {
      console.error("Update banner error:", error);
      res.status(500).json({ error: "Failed to update banner" });
    }
  });

  app.delete("/api/banners/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const banner = await storage.getBanner(id);
      if (banner) {
        const filePath = path.join(uploadDir, banner.imageFilename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
      const success = await storage.deleteBanner(id);
      if (!success) {
        return res.status(404).json({ error: "Banner not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Delete banner error:", error);
      res.status(500).json({ error: "Failed to delete banner" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
