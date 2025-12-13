import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { mapFieldFromApi, mapFieldToApi, mapCropFromApi } from "@/lib/apiAdapters";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Map, Leaf, Ruler, Search } from "lucide-react";
import type { Field, InsertField, Crop } from "@shared/schema";

const soilTypes = [
  "Clay",
  "Sandy",
  "Loamy",
  "Silty",
  "Peaty",
  "Chalky",
  "Mixed",
];

const sizeUnits = [
  { value: "acres", label: "Acres" },
  { value: "hectares", label: "Hectares" },
  { value: "sqft", label: "Square Feet" },
];

function FieldForm({
  field,
  crops,
  onSubmit,
  onCancel,
  isSubmitting,
}: {
  field?: Field;
  crops: Crop[];
  onSubmit: (data: InsertField) => void;
  onCancel: () => void;
  isSubmitting: boolean;
}) {
  const [formData, setFormData] = useState<InsertField>({
    name: field?.name ?? "",
    size: field?.size ?? 1,
    sizeUnit: field?.sizeUnit ?? "acres",
    soilType: field?.soilType ?? "",
    currentCropId: field?.currentCropId ?? undefined,
    notes: field?.notes ?? "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Field Name</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., North Field, Plot A"
          required
          data-testid="input-field-name"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="size">Size</Label>
          <Input
            id="size"
            type="number"
            min="0.01"
            step="0.01"
            value={formData.size}
            onChange={(e) =>
              setFormData({ ...formData, size: Number(e.target.value) })
            }
            required
            data-testid="input-field-size"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sizeUnit">Unit</Label>
          <Select
            value={formData.sizeUnit}
            onValueChange={(value: InsertField["sizeUnit"]) =>
              setFormData({ ...formData, sizeUnit: value })
            }
          >
            <SelectTrigger data-testid="select-field-unit">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sizeUnits.map((unit) => (
                <SelectItem key={unit.value} value={unit.value}>
                  {unit.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="soilType">Soil Type</Label>
        <Select
          value={formData.soilType}
          onValueChange={(value) => setFormData({ ...formData, soilType: value })}
        >
          <SelectTrigger data-testid="select-field-soil">
            <SelectValue placeholder="Select soil type" />
          </SelectTrigger>
          <SelectContent>
            {soilTypes.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="currentCrop">Current Crop (Optional)</Label>
        <Select
          value={formData.currentCropId ?? "none"}
          onValueChange={(value) =>
            setFormData({
              ...formData,
              currentCropId: value === "none" ? undefined : value,
            })
          }
        >
          <SelectTrigger data-testid="select-field-crop">
            <SelectValue placeholder="Select current crop" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">No crop planted</SelectItem>
            {crops.map((crop) => (
              <SelectItem key={crop.id} value={crop.id}>
                {crop.name} - {crop.variety}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Additional notes about this field..."
          className="min-h-[80px]"
          data-testid="input-field-notes"
        />
      </div>
      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} data-testid="button-cancel">
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting} data-testid="button-submit-field">
          {isSubmitting ? "Saving..." : field ? "Update Field" : "Add Field"}
        </Button>
      </div>
    </form>
  );
}

function FieldCard({
  field,
  crops,
  onEdit,
  onDelete,
}: {
  field: Field;
  crops: Crop[];
  onEdit: () => void;
  onDelete: () => void;
}) {
  const currentCrop = crops.find((c) => c.id === field.currentCropId);
  const unitLabel = sizeUnits.find((u) => u.value === field.sizeUnit)?.label ?? field.sizeUnit;

  return (
    <Card className="hover-elevate group" data-testid={`card-field-${field.id}`}>
      <CardContent className="p-0">
        <div
          className="h-32 rounded-t-lg flex items-center justify-center relative"
          style={{
            background: currentCrop
              ? "linear-gradient(135deg, hsl(142, 50%, 45%) 0%, hsl(142, 40%, 35%) 100%)"
              : "linear-gradient(135deg, hsl(45, 30%, 70%) 0%, hsl(45, 20%, 55%) 100%)",
          }}
        >
          {currentCrop ? (
            <div className="text-center text-white">
              <Leaf className="h-8 w-8 mx-auto mb-2" />
              <p className="font-semibold">{currentCrop.name}</p>
              <p className="text-sm opacity-80">{currentCrop.variety}</p>
            </div>
          ) : (
            <div className="text-center text-white/80">
              <Map className="h-8 w-8 mx-auto mb-2" />
              <p className="text-sm">Fallow</p>
            </div>
          )}
          <div
            className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              variant="secondary"
              size="icon"
              className="h-8 w-8"
              onClick={onEdit}
              data-testid={`button-edit-field-${field.id}`}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              className="h-8 w-8"
              onClick={onDelete}
              data-testid={`button-delete-field-${field.id}`}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-lg">{field.name}</h3>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <Badge variant="secondary" className="flex items-center gap-1">
              <Ruler className="h-3 w-3" />
              {field.size} {unitLabel}
            </Badge>
            <Badge variant="outline">{field.soilType}</Badge>
          </div>
          {field.notes && (
            <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
              {field.notes}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function FieldsPage() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingField, setEditingField] = useState<Field | undefined>();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: fields = [], isLoading } = useQuery<Field[]>({
    queryKey: ["/api/fields"],
    select: (data) => data?.map(mapFieldFromApi) ?? [],
  });

  const { data: crops = [] } = useQuery<Crop[]>({
    queryKey: ["/api/crops"],
    select: (data) => data?.map(mapCropFromApi) ?? [],
  });

  const createMutation = useMutation({
    mutationFn: (data: InsertField) => apiRequest("POST", "/api/fields", mapFieldToApi(data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fields"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      setDialogOpen(false);
      toast({ title: "Field added successfully" });
    },
    onError: () => {
      toast({ title: "Failed to add field", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: InsertField }) =>
      apiRequest("PATCH", `/api/fields/${id}`, mapFieldToApi(data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fields"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      setDialogOpen(false);
      setEditingField(undefined);
      toast({ title: "Field updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update field", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/fields/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fields"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({ title: "Field deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete field", variant: "destructive" });
    },
  });

  const handleSubmit = (data: InsertField) => {
    if (editingField) {
      updateMutation.mutate({ id: editingField.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (field: Field) => {
    setEditingField(field);
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this field?")) {
      deleteMutation.mutate(id);
    }
  };

  const filteredFields = fields.filter((field) =>
    field.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalArea = fields.reduce((sum, f) => {
    if (f.sizeUnit === "acres") return sum + f.size;
    if (f.sizeUnit === "hectares") return sum + f.size * 2.471;
    return sum + f.size / 43560;
  }, 0);

  const plantedFields = fields.filter((f) => f.currentCropId).length;

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Fields</h1>
          <p className="text-muted-foreground mt-1">
            Manage your farm plots and track crop rotation
          </p>
        </div>
        <Dialog
          open={dialogOpen}
          onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) setEditingField(undefined);
          }}
        >
          <DialogTrigger asChild>
            <Button data-testid="button-add-field">
              <Plus className="h-4 w-4 mr-2" />
              Add Field
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingField ? "Edit Field" : "Add New Field"}</DialogTitle>
              <DialogDescription>
                Provide field details including size, soil type, and current crop.
              </DialogDescription>
            </DialogHeader>
            <FieldForm
              field={editingField}
              crops={crops}
              onSubmit={handleSubmit}
              onCancel={() => {
                setDialogOpen(false);
                setEditingField(undefined);
              }}
              isSubmitting={createMutation.isPending || updateMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="hover-elevate">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Map className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Fields</p>
                <p className="text-2xl font-bold" data-testid="stat-total-fields">{fields.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Ruler className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Area</p>
                <p className="text-2xl font-bold" data-testid="stat-total-area">
                  {totalArea.toFixed(1)} acres
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                <Leaf className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Planted Fields</p>
                <p className="text-2xl font-bold" data-testid="stat-planted-fields">
                  {plantedFields} / {fields.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search fields..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
            data-testid="input-search-fields"
          />
        </div>
        <Badge variant="secondary">{filteredFields.length} fields</Badge>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-56 w-full rounded-lg" />
          ))}
        </div>
      ) : filteredFields.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFields.map((field) => (
            <FieldCard
              key={field.id}
              field={field}
              crops={crops}
              onEdit={() => handleEdit(field)}
              onDelete={() => handleDelete(field.id)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Map className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-medium mb-1">No fields found</h3>
          <p className="text-muted-foreground mb-4">
            {searchTerm
              ? "Try adjusting your search"
              : "Get started by adding your first field"}
          </p>
          {!searchTerm && (
            <Button onClick={() => setDialogOpen(true)} data-testid="button-add-first-field">
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Field
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
