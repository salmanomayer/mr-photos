import { storage } from "./storage";

async function seed() {
  try {
    // Check if admin user already exists
    const existingUser = await storage.getUserByEmail("salmanom@gmail.com");
    if (existingUser) {
      console.log("Admin user already exists");
      return;
    }

    // Create admin user
    const user = await storage.createUser({
      email: "salmanom@gmail.com",
      password: "Admin123!",
      name: "Admin",
      role: "admin",
    });

    console.log("Admin user created:", user);

    // Create default categories
    const categories = ["Nature", "Urban", "Wildlife", "Portrait", "Travel", "Food", "Architecture", "Abstract", "Macro", "Sports", "Events", "Other"];
    
    for (const categoryName of categories) {
      const existing = await storage.getCategoryByName(categoryName);
      if (!existing) {
        await storage.createCategory({
          name: categoryName,
          description: `${categoryName} images`,
        });
        console.log(`Created category: ${categoryName}`);
      }
    }

    console.log("Seeding completed!");
  } catch (error) {
    console.error("Seeding error:", error);
    process.exit(1);
  }
}

seed().then(() => process.exit(0));
