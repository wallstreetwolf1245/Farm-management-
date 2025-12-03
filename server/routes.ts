import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertCropSchema,
  insertLivestockSchema,
  insertTaskSchema,
  insertInventorySchema,
  insertFinanceSchema,
  insertFieldSchema,
} from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Dashboard Stats
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // Activities
  app.get("/api/activities", async (req, res) => {
    try {
      const activities = await storage.getActivities();
      res.json(activities);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch activities" });
    }
  });

  // Crops
  app.get("/api/crops", async (req, res) => {
    try {
      const crops = await storage.getCrops();
      res.json(crops);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch crops" });
    }
  });

  app.get("/api/crops/:id", async (req, res) => {
    try {
      const crop = await storage.getCrop(req.params.id);
      if (!crop) {
        return res.status(404).json({ error: "Crop not found" });
      }
      res.json(crop);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch crop" });
    }
  });

  app.post("/api/crops", async (req, res) => {
    try {
      const validated = insertCropSchema.parse(req.body);
      const crop = await storage.createCrop(validated);
      res.status(201).json(crop);
    } catch (error) {
      res.status(400).json({ error: "Invalid crop data" });
    }
  });

  app.patch("/api/crops/:id", async (req, res) => {
    try {
      const crop = await storage.updateCrop(req.params.id, req.body);
      if (!crop) {
        return res.status(404).json({ error: "Crop not found" });
      }
      res.json(crop);
    } catch (error) {
      res.status(400).json({ error: "Failed to update crop" });
    }
  });

  app.delete("/api/crops/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteCrop(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Crop not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete crop" });
    }
  });

  // Livestock
  app.get("/api/livestock", async (req, res) => {
    try {
      const livestock = await storage.getLivestock();
      res.json(livestock);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch livestock" });
    }
  });

  app.get("/api/livestock/:id", async (req, res) => {
    try {
      const animal = await storage.getLivestockById(req.params.id);
      if (!animal) {
        return res.status(404).json({ error: "Animal not found" });
      }
      res.json(animal);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch animal" });
    }
  });

  app.post("/api/livestock", async (req, res) => {
    try {
      const validated = insertLivestockSchema.parse(req.body);
      const animal = await storage.createLivestock(validated);
      res.status(201).json(animal);
    } catch (error) {
      res.status(400).json({ error: "Invalid livestock data" });
    }
  });

  app.patch("/api/livestock/:id", async (req, res) => {
    try {
      const animal = await storage.updateLivestock(req.params.id, req.body);
      if (!animal) {
        return res.status(404).json({ error: "Animal not found" });
      }
      res.json(animal);
    } catch (error) {
      res.status(400).json({ error: "Failed to update animal" });
    }
  });

  app.delete("/api/livestock/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteLivestock(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Animal not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete animal" });
    }
  });

  // Tasks
  app.get("/api/tasks", async (req, res) => {
    try {
      const tasks = await storage.getTasks();
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  app.get("/api/tasks/:id", async (req, res) => {
    try {
      const task = await storage.getTask(req.params.id);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch task" });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const validated = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(validated);
      res.status(201).json(task);
    } catch (error) {
      res.status(400).json({ error: "Invalid task data" });
    }
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const task = await storage.updateTask(req.params.id, req.body);
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      res.status(400).json({ error: "Failed to update task" });
    }
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteTask(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Task not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete task" });
    }
  });

  // Inventory
  app.get("/api/inventory", async (req, res) => {
    try {
      const inventory = await storage.getInventory();
      res.json(inventory);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch inventory" });
    }
  });

  app.get("/api/inventory/:id", async (req, res) => {
    try {
      const item = await storage.getInventoryItem(req.params.id);
      if (!item) {
        return res.status(404).json({ error: "Item not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch item" });
    }
  });

  app.post("/api/inventory", async (req, res) => {
    try {
      const validated = insertInventorySchema.parse(req.body);
      const item = await storage.createInventoryItem(validated);
      res.status(201).json(item);
    } catch (error) {
      res.status(400).json({ error: "Invalid inventory data" });
    }
  });

  app.patch("/api/inventory/:id", async (req, res) => {
    try {
      const item = await storage.updateInventoryItem(req.params.id, req.body);
      if (!item) {
        return res.status(404).json({ error: "Item not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(400).json({ error: "Failed to update item" });
    }
  });

  app.delete("/api/inventory/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteInventoryItem(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Item not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete item" });
    }
  });

  // Finances
  app.get("/api/finances", async (req, res) => {
    try {
      const finances = await storage.getFinances();
      res.json(finances);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch finances" });
    }
  });

  app.get("/api/finances/:id", async (req, res) => {
    try {
      const record = await storage.getFinanceRecord(req.params.id);
      if (!record) {
        return res.status(404).json({ error: "Record not found" });
      }
      res.json(record);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch record" });
    }
  });

  app.post("/api/finances", async (req, res) => {
    try {
      const validated = insertFinanceSchema.parse(req.body);
      const record = await storage.createFinanceRecord(validated);
      res.status(201).json(record);
    } catch (error) {
      res.status(400).json({ error: "Invalid finance data" });
    }
  });

  app.patch("/api/finances/:id", async (req, res) => {
    try {
      const record = await storage.updateFinanceRecord(req.params.id, req.body);
      if (!record) {
        return res.status(404).json({ error: "Record not found" });
      }
      res.json(record);
    } catch (error) {
      res.status(400).json({ error: "Failed to update record" });
    }
  });

  app.delete("/api/finances/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteFinanceRecord(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Record not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete record" });
    }
  });

  // Fields
  app.get("/api/fields", async (req, res) => {
    try {
      const fields = await storage.getFields();
      res.json(fields);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch fields" });
    }
  });

  app.get("/api/fields/:id", async (req, res) => {
    try {
      const field = await storage.getField(req.params.id);
      if (!field) {
        return res.status(404).json({ error: "Field not found" });
      }
      res.json(field);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch field" });
    }
  });

  app.post("/api/fields", async (req, res) => {
    try {
      const validated = insertFieldSchema.parse(req.body);
      const field = await storage.createField(validated);
      res.status(201).json(field);
    } catch (error) {
      res.status(400).json({ error: "Invalid field data" });
    }
  });

  app.patch("/api/fields/:id", async (req, res) => {
    try {
      const field = await storage.updateField(req.params.id, req.body);
      if (!field) {
        return res.status(404).json({ error: "Field not found" });
      }
      res.json(field);
    } catch (error) {
      res.status(400).json({ error: "Failed to update field" });
    }
  });

  app.delete("/api/fields/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteField(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Field not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete field" });
    }
  });

  return httpServer;
}
