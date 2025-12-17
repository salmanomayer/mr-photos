import { db } from "./db";
import { users, categories, images, apiSettings, siteSettings, banners, type User, type InsertUser, type Category, type InsertCategory, type Image, type InsertImage, type ApiSettings, type InsertApiSettings, type SiteSettings, type InsertSiteSettings, type Banner, type InsertBanner } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import bcrypt from "bcryptjs";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  validatePassword(email: string, password: string): Promise<User | null>;
  updateUser(id: number, data: { name?: string; email?: string; password?: string }): Promise<User | undefined>;
  getUsers(): Promise<User[]>;
  deleteUser(id: number): Promise<boolean>;
  
  getCategories(): Promise<Category[]>;
  getCategory(id: number): Promise<Category | undefined>;
  getCategoryByName(name: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: number, data: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: number): Promise<boolean>;
  
  getImages(): Promise<Image[]>;
  getPublishedImages(): Promise<Image[]>;
  getImage(id: number): Promise<Image | undefined>;
  createImage(image: InsertImage): Promise<Image>;
  updateImage(id: number, data: Partial<InsertImage>): Promise<Image | undefined>;
  deleteImage(id: number): Promise<boolean>;
  getImagesByCategory(categoryId: number): Promise<Image[]>;
  
  getApiSettings(userId: number, provider: string): Promise<ApiSettings | undefined>;
  getApiSettingsByUserId(userId: number): Promise<ApiSettings[]>;
  createApiSettings(settings: InsertApiSettings): Promise<ApiSettings>;
  updateApiSettings(id: number, data: Partial<InsertApiSettings>): Promise<ApiSettings | undefined>;
  deleteApiSettings(id: number): Promise<boolean>;
  setActiveApiProvider(userId: number, provider: string): Promise<void>;
  
  getSiteSettings(): Promise<SiteSettings | null>;
  updateSiteSettings(data: Partial<InsertSiteSettings>): Promise<SiteSettings>;

  getBanners(): Promise<Banner[]>;
  getBanner(id: number): Promise<Banner | undefined>;
  createBanner(banner: InsertBanner): Promise<Banner>;
  updateBanner(id: number, data: Partial<InsertBanner>): Promise<Banner | undefined>;
  deleteBanner(id: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(insertUser.password, 12);
    const [user] = await db.insert(users).values({
      ...insertUser,
      password: hashedPassword,
    }).returning();
    return user;
  }

  async validatePassword(email: string, password: string): Promise<User | null> {
    const user = await this.getUserByEmail(email);
    if (!user) return null;
    
    const isValid = await bcrypt.compare(password, user.password);
    return isValid ? user : null;
  }

  async updateUser(id: number, data: { name?: string; email?: string; password?: string }): Promise<User | undefined> {
    const updateData: any = {};
    if (data.name) updateData.name = data.name;
    if (data.email) updateData.email = data.email;
    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 12);
    }
    
    const [user] = await db.update(users).set(updateData).where(eq(users.id, id)).returning();
    return user;
  }

  async getUsers(): Promise<User[]> {
    return db.select().from(users);
  }

  async deleteUser(id: number): Promise<boolean> {
    const result = await db.delete(users).where(eq(users.id, id)).returning();
    return result.length > 0;
  }

  async getCategories(): Promise<Category[]> {
    return db.select().from(categories);
  }

  async getCategory(id: number): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category;
  }

  async getCategoryByName(name: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.name, name));
    return category;
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const [category] = await db.insert(categories).values(insertCategory).returning();
    return category;
  }

  async updateCategory(id: number, data: Partial<InsertCategory>): Promise<Category | undefined> {
    const [category] = await db.update(categories).set(data).where(eq(categories.id, id)).returning();
    return category;
  }

  async deleteCategory(id: number): Promise<boolean> {
    const result = await db.delete(categories).where(eq(categories.id, id)).returning();
    return result.length > 0;
  }

  async getImages(): Promise<Image[]> {
    return db.select().from(images);
  }

  async getPublishedImages(): Promise<Image[]> {
    return db.select().from(images).where(eq(images.isPublished, true));
  }

  async getImage(id: number): Promise<Image | undefined> {
    const [image] = await db.select().from(images).where(eq(images.id, id));
    return image;
  }

  async createImage(insertImage: InsertImage): Promise<Image> {
    const [image] = await db.insert(images).values(insertImage as any).returning();
    return image;
  }

  async updateImage(id: number, data: Partial<InsertImage>): Promise<Image | undefined> {
    const updateData: any = { ...data, updatedAt: new Date() };
    const [image] = await db.update(images).set(updateData).where(eq(images.id, id)).returning();
    return image;
  }

  async deleteImage(id: number): Promise<boolean> {
    const result = await db.delete(images).where(eq(images.id, id)).returning();
    return result.length > 0;
  }

  async getImagesByCategory(categoryId: number): Promise<Image[]> {
    const { sql } = await import("drizzle-orm");
    return db
      .select()
      .from(images)
      .where(sql`${images.categoryIds} @> ${JSON.stringify([categoryId])}::jsonb` as any);
  }

  async getApiSettings(userId: number, provider: string): Promise<ApiSettings | undefined> {
    const [setting] = await db
      .select()
      .from(apiSettings)
      .where(and(eq(apiSettings.userId, userId), eq(apiSettings.provider, provider)));
    return setting;
  }

  async getApiSettingsByUserId(userId: number): Promise<ApiSettings[]> {
    return db.select().from(apiSettings).where(eq(apiSettings.userId, userId));
  }

  async createApiSettings(insertSettings: InsertApiSettings): Promise<ApiSettings> {
    const [setting] = await db.insert(apiSettings).values(insertSettings).returning();
    return setting;
  }

  async updateApiSettings(id: number, data: Partial<InsertApiSettings>): Promise<ApiSettings | undefined> {
    const updateData: any = { ...data, updatedAt: new Date() };
    const [setting] = await db.update(apiSettings).set(updateData).where(eq(apiSettings.id, id)).returning();
    return setting;
  }

  async deleteApiSettings(id: number): Promise<boolean> {
    const result = await db.delete(apiSettings).where(eq(apiSettings.id, id)).returning();
    return result.length > 0;
  }

  async setActiveApiProvider(userId: number, provider: string): Promise<void> {
    await db.update(apiSettings).set({ isActive: false }).where(eq(apiSettings.userId, userId));
    await db
      .update(apiSettings)
      .set({ isActive: true })
      .where(and(eq(apiSettings.userId, userId), eq(apiSettings.provider, provider)));
  }

  async getSiteSettings(): Promise<SiteSettings | null> {
    const [settings] = await db.select().from(siteSettings).limit(1);
    return settings || null;
  }

  async updateSiteSettings(data: Partial<InsertSiteSettings>): Promise<SiteSettings> {
    const existing = await this.getSiteSettings();
    if (existing) {
      const updateData: Partial<InsertSiteSettings> = {};
      if (data.siteName !== undefined) updateData.siteName = data.siteName;
      if (data.siteDescription !== undefined) updateData.siteDescription = data.siteDescription;
      if (data.footerText !== undefined) updateData.footerText = data.footerText;
      if (data.logoFilename !== undefined) updateData.logoFilename = data.logoFilename;

      const [updated] = await db
        .update(siteSettings)
        .set(updateData as any)
        .where(eq(siteSettings.id, existing.id))
        .returning();
      return updated;
    } else {
      const createData: Partial<InsertSiteSettings> = {};
      if (data.siteName !== undefined) createData.siteName = data.siteName;
      if (data.siteDescription !== undefined) createData.siteDescription = data.siteDescription;
      if (data.footerText !== undefined) createData.footerText = data.footerText;
      if (data.logoFilename !== undefined) createData.logoFilename = data.logoFilename;

      const [created] = await db.insert(siteSettings).values(createData as any).returning();
      return created;
    }
  }

  async getBanners(): Promise<Banner[]> {
    return db.select().from(banners);
  }

  async getBanner(id: number): Promise<Banner | undefined> {
    const [banner] = await db.select().from(banners).where(eq(banners.id, id));
    return banner;
  }

  async createBanner(insertBanner: InsertBanner): Promise<Banner> {
    const [banner] = await db.insert(banners).values(insertBanner).returning();
    return banner;
  }

  async updateBanner(id: number, data: Partial<InsertBanner>): Promise<Banner | undefined> {
    const updateData: any = { ...data, updatedAt: new Date() };
    const [banner] = await db.update(banners).set(updateData).where(eq(banners.id, id)).returning();
    return banner;
  }

  async deleteBanner(id: number): Promise<boolean> {
    const result = await db.delete(banners).where(eq(banners.id, id)).returning();
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();
