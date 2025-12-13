import type {
  InsertTask,
  Task,
  Crop,
  InsertCrop,
  Livestock,
  InsertLivestock,
  InventoryItem,
  InsertInventory,
  FinanceRecord,
  InsertFinance,
  Field,
  InsertField,
} from "@shared/schema";

const statusMapToApi: Record<Task["status"], string> = {
  pending: "pending",
  in_progress: "in_progress",
  completed: "completed",
  overdue: "overdue",
};

const statusMapFromApi: Record<string, Task["status"]> = {
  // Lowercase (from JsonPropertyName in backend)
  pending: "pending",
  in_progress: "in_progress",
  completed: "completed",
  overdue: "overdue",
  // PascalCase (fallback for compatibility)
  Pending: "pending",
  InProgress: "in_progress",
  Completed: "completed",
  Overdue: "overdue",
};

const priorityMapToApi: Record<Task["priority"], string> = {
  low: "low",
  medium: "medium",
  high: "high",
  urgent: "urgent",
};

const priorityMapFromApi: Record<string, Task["priority"]> = {
  // Lowercase (from JsonPropertyName in backend)
  low: "low",
  medium: "medium",
  high: "high",
  urgent: "urgent",
  // PascalCase (fallback for compatibility)
  Low: "low",
  Medium: "medium",
  High: "high",
  Urgent: "urgent",
};

const categoryMapToApi: Record<Task["category"], string> = {
  planting: "planting",
  harvesting: "harvesting",
  feeding: "feeding",
  maintenance: "maintenance",
  veterinary: "veterinary",
  other: "other",
};

const categoryMapFromApi: Record<string, Task["category"]> = {
  // Lowercase (from JsonPropertyName in backend)
  planting: "planting",
  harvesting: "harvesting",
  feeding: "feeding",
  maintenance: "maintenance",
  veterinary: "veterinary",
  other: "other",
  // PascalCase (fallback for compatibility)
  Planting: "planting",
  Harvesting: "harvesting",
  Feeding: "feeding",
  Maintenance: "maintenance",
  Veterinary: "veterinary",
  Other: "other",
};

function normalizeDateString(input?: string | null) {
  if (!input) return "";
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return input;
  return date.toISOString().split("T")[0];
}

// Converts API Task (PascalCase + enum casing) to UI Task shape.
export function mapTaskFromApi(api: any): Task {
  if (!api) {
    throw new Error("Cannot map empty task payload");
  }

  return {
    id: api.Id ?? api.id,
    title: api.Title ?? api.title ?? "",
    description: api.Description ?? api.description ?? "",
    dueDate: normalizeDateString(api.DueDate ?? api.dueDate),
    priority: priorityMapFromApi[api.Priority] ?? "medium",
    status: statusMapFromApi[api.Status] ?? "pending",
    category: categoryMapFromApi[api.Category] ?? "other",
    relatedCropId: api.RelatedCropId ?? api.relatedCropId ?? undefined,
    relatedLivestockId: api.RelatedLivestockId ?? api.relatedLivestockId ?? undefined,
  };
}

// Converts UI InsertTask to ASP.NET friendly payload (PascalCase + enum casing).
export function mapTaskToApi(task: InsertTask) {
  return {
    Title: task.title,
    Description: task.description ?? "",
    DueDate: task.dueDate,
    Priority: priorityMapToApi[task.priority],
    Status: statusMapToApi[task.status],
    Category: categoryMapToApi[task.category],
    RelatedCropId: task.relatedCropId ?? null,
    RelatedLivestockId: task.relatedLivestockId ?? null,
  };
}

// Crops
export function mapCropFromApi(api: any): Crop {
  if (!api) throw new Error("Cannot map empty crop payload");
  return {
    id: api.Id ?? api.id,
    name: api.Name ?? api.name ?? "",
    variety: api.Variety ?? api.variety ?? "",
    fieldId: api.FieldId ?? api.fieldId ?? "",
    plantedDate: normalizeDateString(api.PlantedDate ?? api.plantedDate),
    expectedHarvestDate: normalizeDateString(api.ExpectedHarvestDate ?? api.expectedHarvestDate),
    growthStage: api.GrowthStage ?? api.growthStage ?? "seedling",
    notes: api.Notes ?? api.notes ?? "",
  };
}

export function mapCropToApi(crop: InsertCrop) {
  return {
    Name: crop.name,
    Variety: crop.variety,
    FieldId: crop.fieldId,
    PlantedDate: crop.plantedDate,
    ExpectedHarvestDate: crop.expectedHarvestDate,
    GrowthStage: crop.growthStage,
    Notes: crop.notes ?? "",
  };
}

// Livestock
export function mapLivestockFromApi(api: any): Livestock {
  if (!api) throw new Error("Cannot map empty livestock payload");
  return {
    id: api.Id ?? api.id,
    name: api.Name ?? api.name ?? "",
    type: api.Type ?? api.type ?? "other",
    breed: api.Breed ?? api.breed ?? "",
    birthDate: normalizeDateString(api.BirthDate ?? api.birthDate),
    healthStatus: api.HealthStatus ?? api.healthStatus ?? "healthy",
    notes: api.Notes ?? api.notes ?? "",
    tagNumber: api.TagNumber ?? api.tagNumber ?? "",
  };
}

export function mapLivestockToApi(l: InsertLivestock) {
  return {
    Name: l.name,
    Type: l.type,
    Breed: l.breed,
    BirthDate: l.birthDate,
    HealthStatus: l.healthStatus,
    Notes: l.notes ?? "",
    TagNumber: l.tagNumber,
  };
}

// Inventory
export function mapInventoryFromApi(api: any): InventoryItem {
  if (!api) throw new Error("Cannot map empty inventory payload");
  return {
    id: api.Id ?? api.id,
    name: api.Name ?? api.name ?? "",
    category: api.Category ?? api.category ?? "supplies",
    quantity: Number(api.Quantity ?? api.quantity ?? 0),
    unit: api.Unit ?? api.unit ?? "",
    reorderLevel: Number(api.ReorderLevel ?? api.reorderLevel ?? 0),
    lastUpdated: normalizeDateString(api.LastUpdated ?? api.lastUpdated) || new Date().toISOString(),
    notes: api.Notes ?? api.notes ?? "",
  };
}

export function mapInventoryToApi(item: InsertInventory) {
  return {
    Name: item.name,
    Category: item.category,
    Quantity: item.quantity,
    Unit: item.unit,
    ReorderLevel: item.reorderLevel,
    Notes: item.notes ?? "",
  };
}

// Finances
export function mapFinanceFromApi(api: any): FinanceRecord {
  if (!api) throw new Error("Cannot map empty finance payload");
  return {
    id: api.Id ?? api.id,
    type: api.Type ?? api.type ?? "expense",
    category: api.Category ?? api.category ?? "",
    amount: Number(api.Amount ?? api.amount ?? 0),
    date: normalizeDateString(api.Date ?? api.date),
    description: api.Description ?? api.description ?? "",
    relatedCropId: api.RelatedCropId ?? api.relatedCropId ?? undefined,
    relatedLivestockId: api.RelatedLivestockId ?? api.relatedLivestockId ?? undefined,
  };
}

export function mapFinanceToApi(f: InsertFinance) {
  return {
    Type: f.type,
    Category: f.category,
    Amount: f.amount,
    Date: f.date,
    Description: f.description ?? "",
    RelatedCropId: f.relatedCropId ?? null,
    RelatedLivestockId: f.relatedLivestockId ?? null,
  };
}

// Fields (best-effort; ASP.NET uses SizeInHectares/Location, UI expects size/sizeUnit/soilType)
export function mapFieldFromApi(api: any): Field {
  if (!api) throw new Error("Cannot map empty field payload");
  const sizeHectares = Number(api.SizeInHectares ?? api.size ?? 0);
  const sizeAcres = sizeHectares * 2.471;

  return {
    id: api.Id ?? api.id,
    name: api.Name ?? api.name ?? "",
    size: sizeAcres || 0,
    sizeUnit: "acres",
    soilType: api.SoilType ?? api.soilType ?? (api.Location ?? api.location ?? "unknown"),
    currentCropId: api.CurrentCropId ?? api.currentCropId ?? undefined,
    notes: api.Notes ?? api.notes ?? "",
  };
}

export function mapFieldToApi(field: InsertField) {
  const toHectares = (value: number, unit: InsertField["sizeUnit"]) => {
    if (unit === "acres") return value / 2.471;
    if (unit === "sqft") return value / 107639;
    return value; // already hectares
  };

  return {
    Name: field.name,
    SizeInHectares: toHectares(field.size, field.sizeUnit),
    Notes: field.notes ?? "",
    // Location/SoilType not present on backend; we place soilType into Location for traceability.
    Location: field.soilType ?? "",
    CurrentCropId: field.currentCropId ?? null,
  };
}

