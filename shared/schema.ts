import { z } from "zod";

// Crops
export interface Crop {
  id: string;
  name: string;
  variety: string;
  fieldId: string;
  plantedDate: string;
  expectedHarvestDate: string;
  growthStage: "seedling" | "vegetative" | "flowering" | "fruiting" | "harvest";
  notes: string;
}

export const insertCropSchema = z.object({
  name: z.string().min(1, "Crop name is required"),
  variety: z.string().min(1, "Variety is required"),
  fieldId: z.string().min(1, "Field is required"),
  plantedDate: z.string().min(1, "Planted date is required"),
  expectedHarvestDate: z.string().min(1, "Expected harvest date is required"),
  growthStage: z.enum(["seedling", "vegetative", "flowering", "fruiting", "harvest"]),
  notes: z.string().optional().default(""),
});

export type InsertCrop = z.infer<typeof insertCropSchema>;

// Livestock
export interface Livestock {
  id: string;
  name: string;
  type: "cattle" | "poultry" | "swine" | "sheep" | "goat" | "horse" | "other";
  breed: string;
  birthDate: string;
  healthStatus: "healthy" | "sick" | "recovering" | "critical";
  notes: string;
  tagNumber: string;
}

export const insertLivestockSchema = z.object({
  name: z.string().min(1, "Name is required"),
  type: z.enum(["cattle", "poultry", "swine", "sheep", "goat", "horse", "other"]),
  breed: z.string().min(1, "Breed is required"),
  birthDate: z.string().min(1, "Birth date is required"),
  healthStatus: z.enum(["healthy", "sick", "recovering", "critical"]),
  notes: z.string().optional().default(""),
  tagNumber: z.string().min(1, "Tag number is required"),
});

export type InsertLivestock = z.infer<typeof insertLivestockSchema>;

// Tasks
export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: "low" | "medium" | "high" | "urgent";
  status: "pending" | "in_progress" | "completed" | "overdue";
  category: "planting" | "harvesting" | "feeding" | "maintenance" | "veterinary" | "other";
  relatedCropId?: string;
  relatedLivestockId?: string;
}

export const insertTaskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional().default(""),
  dueDate: z.string().min(1, "Due date is required"),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  status: z.enum(["pending", "in_progress", "completed", "overdue"]),
  category: z.enum(["planting", "harvesting", "feeding", "maintenance", "veterinary", "other"]),
  relatedCropId: z.string().optional(),
  relatedLivestockId: z.string().optional(),
});

export type InsertTask = z.infer<typeof insertTaskSchema>;

// Inventory
export interface InventoryItem {
  id: string;
  name: string;
  category: "seeds" | "feed" | "equipment" | "supplies" | "fertilizer" | "pesticide";
  quantity: number;
  unit: string;
  reorderLevel: number;
  lastUpdated: string;
  notes: string;
}

export const insertInventorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  category: z.enum(["seeds", "feed", "equipment", "supplies", "fertilizer", "pesticide"]),
  quantity: z.number().min(0, "Quantity must be positive"),
  unit: z.string().min(1, "Unit is required"),
  reorderLevel: z.number().min(0, "Reorder level must be positive"),
  notes: z.string().optional().default(""),
});

export type InsertInventory = z.infer<typeof insertInventorySchema>;

// Finances
export interface FinanceRecord {
  id: string;
  type: "income" | "expense";
  category: string;
  amount: number;
  date: string;
  description: string;
  relatedCropId?: string;
  relatedLivestockId?: string;
}

export const insertFinanceSchema = z.object({
  type: z.enum(["income", "expense"]),
  category: z.string().min(1, "Category is required"),
  amount: z.number().min(0.01, "Amount must be greater than 0"),
  date: z.string().min(1, "Date is required"),
  description: z.string().optional().default(""),
  relatedCropId: z.string().optional(),
  relatedLivestockId: z.string().optional(),
});

export type InsertFinance = z.infer<typeof insertFinanceSchema>;

// Fields
export interface Field {
  id: string;
  name: string;
  size: number;
  sizeUnit: "acres" | "hectares" | "sqft";
  soilType: string;
  currentCropId?: string;
  notes: string;
}

export const insertFieldSchema = z.object({
  name: z.string().min(1, "Field name is required"),
  size: z.number().min(0.01, "Size must be greater than 0"),
  sizeUnit: z.enum(["acres", "hectares", "sqft"]),
  soilType: z.string().min(1, "Soil type is required"),
  currentCropId: z.string().optional(),
  notes: z.string().optional().default(""),
});

export type InsertField = z.infer<typeof insertFieldSchema>;

// Activity Log
export interface Activity {
  id: string;
  type: "crop" | "livestock" | "task" | "inventory" | "finance" | "field";
  action: string;
  description: string;
  timestamp: string;
  relatedId?: string;
}

// Dashboard Stats
export interface DashboardStats {
  totalCrops: number;
  activeLivestock: number;
  pendingTasks: number;
  monthlyRevenue: number;
  monthlyExpenses: number;
  lowStockItems: number;
}
