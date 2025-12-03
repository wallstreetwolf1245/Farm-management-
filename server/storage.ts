import {
  type Crop,
  type InsertCrop,
  type Livestock,
  type InsertLivestock,
  type Task,
  type InsertTask,
  type InventoryItem,
  type InsertInventory,
  type FinanceRecord,
  type InsertFinance,
  type Field,
  type InsertField,
  type Activity,
  type DashboardStats,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Crops
  getCrops(): Promise<Crop[]>;
  getCrop(id: string): Promise<Crop | undefined>;
  createCrop(crop: InsertCrop): Promise<Crop>;
  updateCrop(id: string, crop: Partial<InsertCrop>): Promise<Crop | undefined>;
  deleteCrop(id: string): Promise<boolean>;

  // Livestock
  getLivestock(): Promise<Livestock[]>;
  getLivestockById(id: string): Promise<Livestock | undefined>;
  createLivestock(livestock: InsertLivestock): Promise<Livestock>;
  updateLivestock(id: string, livestock: Partial<InsertLivestock>): Promise<Livestock | undefined>;
  deleteLivestock(id: string): Promise<boolean>;

  // Tasks
  getTasks(): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, task: Partial<InsertTask>): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;

  // Inventory
  getInventory(): Promise<InventoryItem[]>;
  getInventoryItem(id: string): Promise<InventoryItem | undefined>;
  createInventoryItem(item: InsertInventory): Promise<InventoryItem>;
  updateInventoryItem(id: string, item: Partial<InsertInventory>): Promise<InventoryItem | undefined>;
  deleteInventoryItem(id: string): Promise<boolean>;

  // Finances
  getFinances(): Promise<FinanceRecord[]>;
  getFinanceRecord(id: string): Promise<FinanceRecord | undefined>;
  createFinanceRecord(record: InsertFinance): Promise<FinanceRecord>;
  updateFinanceRecord(id: string, record: Partial<InsertFinance>): Promise<FinanceRecord | undefined>;
  deleteFinanceRecord(id: string): Promise<boolean>;

  // Fields
  getFields(): Promise<Field[]>;
  getField(id: string): Promise<Field | undefined>;
  createField(field: InsertField): Promise<Field>;
  updateField(id: string, field: Partial<InsertField>): Promise<Field | undefined>;
  deleteField(id: string): Promise<boolean>;

  // Activities
  getActivities(): Promise<Activity[]>;
  createActivity(activity: Omit<Activity, "id" | "timestamp">): Promise<Activity>;

  // Dashboard
  getDashboardStats(): Promise<DashboardStats>;
}

export class MemStorage implements IStorage {
  private crops: Map<string, Crop> = new Map();
  private livestock: Map<string, Livestock> = new Map();
  private tasks: Map<string, Task> = new Map();
  private inventory: Map<string, InventoryItem> = new Map();
  private finances: Map<string, FinanceRecord> = new Map();
  private fields: Map<string, Field> = new Map();
  private activities: Map<string, Activity> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Seed some initial fields
    const field1: Field = {
      id: randomUUID(),
      name: "North Field",
      size: 25,
      sizeUnit: "acres",
      soilType: "Loamy",
      notes: "Main crop production area",
    };
    const field2: Field = {
      id: randomUUID(),
      name: "South Pasture",
      size: 15,
      sizeUnit: "acres",
      soilType: "Clay",
      notes: "Used for livestock grazing",
    };
    const field3: Field = {
      id: randomUUID(),
      name: "East Garden",
      size: 2,
      sizeUnit: "acres",
      soilType: "Sandy",
      notes: "Vegetable production",
    };
    this.fields.set(field1.id, field1);
    this.fields.set(field2.id, field2);
    this.fields.set(field3.id, field3);

    // Seed some crops
    const crop1: Crop = {
      id: randomUUID(),
      name: "Tomatoes",
      variety: "Roma",
      fieldId: field1.id,
      plantedDate: "2024-03-15",
      expectedHarvestDate: "2024-07-20",
      growthStage: "flowering",
      notes: "Healthy growth, regular watering needed",
    };
    const crop2: Crop = {
      id: randomUUID(),
      name: "Corn",
      variety: "Sweet Corn",
      fieldId: field1.id,
      plantedDate: "2024-04-01",
      expectedHarvestDate: "2024-08-15",
      growthStage: "vegetative",
      notes: "Applied fertilizer last week",
    };
    const crop3: Crop = {
      id: randomUUID(),
      name: "Lettuce",
      variety: "Butterhead",
      fieldId: field3.id,
      plantedDate: "2024-05-01",
      expectedHarvestDate: "2024-06-15",
      growthStage: "harvest",
      notes: "Ready for harvest this week",
    };
    this.crops.set(crop1.id, crop1);
    this.crops.set(crop2.id, crop2);
    this.crops.set(crop3.id, crop3);

    // Update fields with current crops
    field1.currentCropId = crop1.id;
    field3.currentCropId = crop3.id;

    // Seed some livestock
    const livestock1: Livestock = {
      id: randomUUID(),
      name: "Bessie",
      type: "cattle",
      breed: "Holstein",
      birthDate: "2021-03-15",
      healthStatus: "healthy",
      notes: "Main dairy cow, excellent milk production",
      tagNumber: "COW-001",
    };
    const livestock2: Livestock = {
      id: randomUUID(),
      name: "Cluck",
      type: "poultry",
      breed: "Rhode Island Red",
      birthDate: "2023-06-01",
      healthStatus: "healthy",
      notes: "Part of laying flock",
      tagNumber: "HEN-012",
    };
    const livestock3: Livestock = {
      id: randomUUID(),
      name: "Wilbur",
      type: "swine",
      breed: "Yorkshire",
      birthDate: "2023-09-10",
      healthStatus: "recovering",
      notes: "Recovering from minor illness, isolated for observation",
      tagNumber: "PIG-003",
    };
    this.livestock.set(livestock1.id, livestock1);
    this.livestock.set(livestock2.id, livestock2);
    this.livestock.set(livestock3.id, livestock3);

    // Seed some tasks
    const task1: Task = {
      id: randomUUID(),
      title: "Water tomato plants",
      description: "Deep watering needed due to hot weather",
      dueDate: new Date().toISOString().split("T")[0],
      priority: "high",
      status: "pending",
      category: "planting",
      relatedCropId: crop1.id,
    };
    const task2: Task = {
      id: randomUUID(),
      title: "Feed livestock",
      description: "Morning feeding routine",
      dueDate: new Date().toISOString().split("T")[0],
      priority: "medium",
      status: "pending",
      category: "feeding",
    };
    const task3: Task = {
      id: randomUUID(),
      title: "Harvest lettuce",
      description: "Harvest mature lettuce from East Garden",
      dueDate: new Date(Date.now() + 86400000).toISOString().split("T")[0],
      priority: "high",
      status: "pending",
      category: "harvesting",
      relatedCropId: crop3.id,
    };
    const task4: Task = {
      id: randomUUID(),
      title: "Tractor maintenance",
      description: "Oil change and filter replacement",
      dueDate: new Date(Date.now() + 3 * 86400000).toISOString().split("T")[0],
      priority: "low",
      status: "pending",
      category: "maintenance",
    };
    this.tasks.set(task1.id, task1);
    this.tasks.set(task2.id, task2);
    this.tasks.set(task3.id, task3);
    this.tasks.set(task4.id, task4);

    // Seed some inventory
    const inv1: InventoryItem = {
      id: randomUUID(),
      name: "Tomato Seeds",
      category: "seeds",
      quantity: 5,
      unit: "packets",
      reorderLevel: 10,
      lastUpdated: new Date().toISOString(),
      notes: "Organic Roma variety",
    };
    const inv2: InventoryItem = {
      id: randomUUID(),
      name: "Chicken Feed",
      category: "feed",
      quantity: 150,
      unit: "lbs",
      reorderLevel: 50,
      lastUpdated: new Date().toISOString(),
      notes: "Layer pellets",
    };
    const inv3: InventoryItem = {
      id: randomUUID(),
      name: "Fertilizer 10-10-10",
      category: "fertilizer",
      quantity: 8,
      unit: "bags",
      reorderLevel: 5,
      lastUpdated: new Date().toISOString(),
      notes: "All-purpose fertilizer",
    };
    const inv4: InventoryItem = {
      id: randomUUID(),
      name: "Diesel Fuel",
      category: "supplies",
      quantity: 25,
      unit: "gallons",
      reorderLevel: 30,
      lastUpdated: new Date().toISOString(),
      notes: "For tractor and equipment",
    };
    this.inventory.set(inv1.id, inv1);
    this.inventory.set(inv2.id, inv2);
    this.inventory.set(inv3.id, inv3);
    this.inventory.set(inv4.id, inv4);

    // Seed some finance records
    const fin1: FinanceRecord = {
      id: randomUUID(),
      type: "income",
      category: "Crop Sales",
      amount: 2500,
      date: new Date(Date.now() - 5 * 86400000).toISOString().split("T")[0],
      description: "Sold tomatoes at farmers market",
    };
    const fin2: FinanceRecord = {
      id: randomUUID(),
      type: "income",
      category: "Dairy Products",
      amount: 800,
      date: new Date(Date.now() - 3 * 86400000).toISOString().split("T")[0],
      description: "Weekly milk sales",
    };
    const fin3: FinanceRecord = {
      id: randomUUID(),
      type: "expense",
      category: "Feed",
      amount: 450,
      date: new Date(Date.now() - 7 * 86400000).toISOString().split("T")[0],
      description: "Monthly feed purchase",
    };
    const fin4: FinanceRecord = {
      id: randomUUID(),
      type: "expense",
      category: "Fuel",
      amount: 200,
      date: new Date(Date.now() - 2 * 86400000).toISOString().split("T")[0],
      description: "Diesel for tractor",
    };
    this.finances.set(fin1.id, fin1);
    this.finances.set(fin2.id, fin2);
    this.finances.set(fin3.id, fin3);
    this.finances.set(fin4.id, fin4);

    // Seed some activities
    const act1: Activity = {
      id: randomUUID(),
      type: "crop",
      action: "Planted tomatoes",
      description: "Planted Roma tomatoes in North Field",
      timestamp: new Date(Date.now() - 2 * 86400000).toISOString(),
    };
    const act2: Activity = {
      id: randomUUID(),
      type: "livestock",
      action: "Health check completed",
      description: "Veterinary checkup for all cattle",
      timestamp: new Date(Date.now() - 1 * 86400000).toISOString(),
    };
    const act3: Activity = {
      id: randomUUID(),
      type: "finance",
      action: "Income recorded",
      description: "Sold tomatoes at farmers market - $2,500",
      timestamp: new Date(Date.now() - 5 * 86400000).toISOString(),
    };
    this.activities.set(act1.id, act1);
    this.activities.set(act2.id, act2);
    this.activities.set(act3.id, act3);
  }

  // Crops
  async getCrops(): Promise<Crop[]> {
    return Array.from(this.crops.values());
  }

  async getCrop(id: string): Promise<Crop | undefined> {
    return this.crops.get(id);
  }

  async createCrop(crop: InsertCrop): Promise<Crop> {
    const id = randomUUID();
    const newCrop: Crop = { ...crop, id, notes: crop.notes ?? "" };
    this.crops.set(id, newCrop);
    await this.createActivity({
      type: "crop",
      action: "Crop added",
      description: `Added ${crop.name} (${crop.variety})`,
      relatedId: id,
    });
    return newCrop;
  }

  async updateCrop(id: string, crop: Partial<InsertCrop>): Promise<Crop | undefined> {
    const existing = this.crops.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...crop };
    this.crops.set(id, updated);
    await this.createActivity({
      type: "crop",
      action: "Crop updated",
      description: `Updated ${updated.name}`,
      relatedId: id,
    });
    return updated;
  }

  async deleteCrop(id: string): Promise<boolean> {
    const crop = this.crops.get(id);
    if (!crop) return false;
    this.crops.delete(id);
    await this.createActivity({
      type: "crop",
      action: "Crop removed",
      description: `Removed ${crop.name}`,
    });
    return true;
  }

  // Livestock
  async getLivestock(): Promise<Livestock[]> {
    return Array.from(this.livestock.values());
  }

  async getLivestockById(id: string): Promise<Livestock | undefined> {
    return this.livestock.get(id);
  }

  async createLivestock(livestock: InsertLivestock): Promise<Livestock> {
    const id = randomUUID();
    const newLivestock: Livestock = { ...livestock, id, notes: livestock.notes ?? "" };
    this.livestock.set(id, newLivestock);
    await this.createActivity({
      type: "livestock",
      action: "Animal added",
      description: `Added ${livestock.name} (${livestock.type})`,
      relatedId: id,
    });
    return newLivestock;
  }

  async updateLivestock(id: string, livestock: Partial<InsertLivestock>): Promise<Livestock | undefined> {
    const existing = this.livestock.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...livestock };
    this.livestock.set(id, updated);
    await this.createActivity({
      type: "livestock",
      action: "Animal updated",
      description: `Updated ${updated.name}`,
      relatedId: id,
    });
    return updated;
  }

  async deleteLivestock(id: string): Promise<boolean> {
    const animal = this.livestock.get(id);
    if (!animal) return false;
    this.livestock.delete(id);
    await this.createActivity({
      type: "livestock",
      action: "Animal removed",
      description: `Removed ${animal.name}`,
    });
    return true;
  }

  // Tasks
  async getTasks(): Promise<Task[]> {
    return Array.from(this.tasks.values());
  }

  async getTask(id: string): Promise<Task | undefined> {
    return this.tasks.get(id);
  }

  async createTask(task: InsertTask): Promise<Task> {
    const id = randomUUID();
    const newTask: Task = { ...task, id, description: task.description ?? "" };
    this.tasks.set(id, newTask);
    await this.createActivity({
      type: "task",
      action: "Task created",
      description: `Created task: ${task.title}`,
      relatedId: id,
    });
    return newTask;
  }

  async updateTask(id: string, task: Partial<InsertTask>): Promise<Task | undefined> {
    const existing = this.tasks.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...task };
    this.tasks.set(id, updated);
    if (task.status === "completed") {
      await this.createActivity({
        type: "task",
        action: "Task completed",
        description: `Completed: ${updated.title}`,
        relatedId: id,
      });
    }
    return updated;
  }

  async deleteTask(id: string): Promise<boolean> {
    const task = this.tasks.get(id);
    if (!task) return false;
    this.tasks.delete(id);
    return true;
  }

  // Inventory
  async getInventory(): Promise<InventoryItem[]> {
    return Array.from(this.inventory.values());
  }

  async getInventoryItem(id: string): Promise<InventoryItem | undefined> {
    return this.inventory.get(id);
  }

  async createInventoryItem(item: InsertInventory): Promise<InventoryItem> {
    const id = randomUUID();
    const newItem: InventoryItem = {
      ...item,
      id,
      lastUpdated: new Date().toISOString(),
      notes: item.notes ?? "",
    };
    this.inventory.set(id, newItem);
    await this.createActivity({
      type: "inventory",
      action: "Item added",
      description: `Added ${item.name} to inventory`,
      relatedId: id,
    });
    return newItem;
  }

  async updateInventoryItem(id: string, item: Partial<InsertInventory>): Promise<InventoryItem | undefined> {
    const existing = this.inventory.get(id);
    if (!existing) return undefined;
    const updated: InventoryItem = {
      ...existing,
      ...item,
      lastUpdated: new Date().toISOString(),
    };
    this.inventory.set(id, updated);
    return updated;
  }

  async deleteInventoryItem(id: string): Promise<boolean> {
    const item = this.inventory.get(id);
    if (!item) return false;
    this.inventory.delete(id);
    await this.createActivity({
      type: "inventory",
      action: "Item removed",
      description: `Removed ${item.name} from inventory`,
    });
    return true;
  }

  // Finances
  async getFinances(): Promise<FinanceRecord[]> {
    return Array.from(this.finances.values());
  }

  async getFinanceRecord(id: string): Promise<FinanceRecord | undefined> {
    return this.finances.get(id);
  }

  async createFinanceRecord(record: InsertFinance): Promise<FinanceRecord> {
    const id = randomUUID();
    const newRecord: FinanceRecord = { ...record, id, description: record.description ?? "" };
    this.finances.set(id, newRecord);
    await this.createActivity({
      type: "finance",
      action: record.type === "income" ? "Income recorded" : "Expense recorded",
      description: `${record.category}: $${record.amount}`,
      relatedId: id,
    });
    return newRecord;
  }

  async updateFinanceRecord(id: string, record: Partial<InsertFinance>): Promise<FinanceRecord | undefined> {
    const existing = this.finances.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...record };
    this.finances.set(id, updated);
    return updated;
  }

  async deleteFinanceRecord(id: string): Promise<boolean> {
    const record = this.finances.get(id);
    if (!record) return false;
    this.finances.delete(id);
    return true;
  }

  // Fields
  async getFields(): Promise<Field[]> {
    return Array.from(this.fields.values());
  }

  async getField(id: string): Promise<Field | undefined> {
    return this.fields.get(id);
  }

  async createField(field: InsertField): Promise<Field> {
    const id = randomUUID();
    const newField: Field = { ...field, id, notes: field.notes ?? "" };
    this.fields.set(id, newField);
    await this.createActivity({
      type: "field",
      action: "Field added",
      description: `Added ${field.name} (${field.size} ${field.sizeUnit})`,
      relatedId: id,
    });
    return newField;
  }

  async updateField(id: string, field: Partial<InsertField>): Promise<Field | undefined> {
    const existing = this.fields.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...field };
    this.fields.set(id, updated);
    return updated;
  }

  async deleteField(id: string): Promise<boolean> {
    const field = this.fields.get(id);
    if (!field) return false;
    this.fields.delete(id);
    await this.createActivity({
      type: "field",
      action: "Field removed",
      description: `Removed ${field.name}`,
    });
    return true;
  }

  // Activities
  async getActivities(): Promise<Activity[]> {
    return Array.from(this.activities.values());
  }

  async createActivity(activity: Omit<Activity, "id" | "timestamp">): Promise<Activity> {
    const id = randomUUID();
    const newActivity: Activity = {
      ...activity,
      id,
      timestamp: new Date().toISOString(),
    };
    this.activities.set(id, newActivity);
    return newActivity;
  }

  // Dashboard Stats
  async getDashboardStats(): Promise<DashboardStats> {
    const crops = await this.getCrops();
    const livestock = await this.getLivestock();
    const tasks = await this.getTasks();
    const finances = await this.getFinances();
    const inventory = await this.getInventory();

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const monthlyFinances = finances.filter(
      (f) => new Date(f.date) >= startOfMonth
    );

    const monthlyRevenue = monthlyFinances
      .filter((f) => f.type === "income")
      .reduce((sum, f) => sum + f.amount, 0);

    const monthlyExpenses = monthlyFinances
      .filter((f) => f.type === "expense")
      .reduce((sum, f) => sum + f.amount, 0);

    const pendingTasks = tasks.filter(
      (t) => t.status === "pending" || t.status === "in_progress"
    ).length;

    const lowStockItems = inventory.filter(
      (i) => i.quantity <= i.reorderLevel
    ).length;

    return {
      totalCrops: crops.length,
      activeLivestock: livestock.length,
      pendingTasks,
      monthlyRevenue,
      monthlyExpenses,
      lowStockItems,
    };
  }
}

export const storage = new MemStorage();
