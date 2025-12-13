import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { mapCropFromApi, mapCropToApi, mapFieldFromApi } from "@/lib/apiAdapters";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Leaf, Search } from "lucide-react";
import type { Crop, Field, InsertCrop } from "@shared/schema";

const growthStages = [
  { value: "seedling", label: "Seedling", color: "bg-lime-100 text-lime-700 dark:bg-lime-900/30 dark:text-lime-400" },
  { value: "vegetative", label: "Vegetative", color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
  { value: "flowering", label: "Flowering", color: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400" },
  { value: "fruiting", label: "Fruiting", color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" },
  { value: "harvest", label: "Ready for Harvest", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
];

function GrowthStageProgress({ stage }: { stage: string }) {
  const stageIndex = growthStages.findIndex((s) => s.value === stage);
  const progress = ((stageIndex + 1) / growthStages.length) * 100;
  const stageInfo = growthStages[stageIndex];

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <Badge className={stageInfo?.color}>{stageInfo?.label}</Badge>
        <span className="text-muted-foreground">{Math.round(progress)}%</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

function CropForm({
  crop,
  fields,
  onSubmit,
  onCancel,
  isSubmitting,
}: {
  crop?: Crop;
  fields: Field[];
  onSubmit: (data: InsertCrop) => void;
  onCancel: () => void;
  isSubmitting: boolean;
}) {
  const [formData, setFormData] = useState<InsertCrop>({
    name: crop?.name ?? "",
    variety: crop?.variety ?? "",
    fieldId: crop?.fieldId ?? "",
    plantedDate: crop?.plantedDate ?? new Date().toISOString().split("T")[0],
    expectedHarvestDate: crop?.expectedHarvestDate ?? "",
    growthStage: crop?.growthStage ?? "seedling",
    notes: crop?.notes ?? "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Crop Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Tomatoes"
            required
            data-testid="input-crop-name"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="variety">Variety</Label>
          <Input
            id="variety"
            value={formData.variety}
            onChange={(e) => setFormData({ ...formData, variety: e.target.value })}
            placeholder="e.g., Roma"
            required
            data-testid="input-crop-variety"
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="field">Field</Label>
        <Select
          value={formData.fieldId}
          onValueChange={(value) => setFormData({ ...formData, fieldId: value })}
        >
          <SelectTrigger data-testid="select-crop-field">
            <SelectValue placeholder="Select a field" />
          </SelectTrigger>
          <SelectContent>
            {fields.map((field) => (
              <SelectItem key={field.id} value={field.id}>
                {field.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="plantedDate">Planted Date</Label>
          <Input
            id="plantedDate"
            type="date"
            value={formData.plantedDate}
            onChange={(e) => setFormData({ ...formData, plantedDate: e.target.value })}
            required
            data-testid="input-crop-planted-date"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="expectedHarvestDate">Expected Harvest</Label>
          <Input
            id="expectedHarvestDate"
            type="date"
            value={formData.expectedHarvestDate}
            onChange={(e) => setFormData({ ...formData, expectedHarvestDate: e.target.value })}
            required
            data-testid="input-crop-harvest-date"
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="growthStage">Growth Stage</Label>
        <Select
          value={formData.growthStage}
          onValueChange={(value: InsertCrop["growthStage"]) =>
            setFormData({ ...formData, growthStage: value })
          }
        >
          <SelectTrigger data-testid="select-crop-stage">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {growthStages.map((stage) => (
              <SelectItem key={stage.value} value={stage.value}>
                {stage.label}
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
          placeholder="Additional notes about this crop..."
          className="min-h-[80px]"
          data-testid="input-crop-notes"
        />
      </div>
      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} data-testid="button-cancel">
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting} data-testid="button-submit-crop">
          {isSubmitting ? "Saving..." : crop ? "Update Crop" : "Add Crop"}
        </Button>
      </div>
    </form>
  );
}

export default function Crops() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState<Crop | undefined>();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: crops = [], isLoading } = useQuery<Crop[]>({
    queryKey: ["/api/crops"],
    select: (data) => data?.map(mapCropFromApi) ?? [],
  });

  const { data: fields = [] } = useQuery<Field[]>({
    queryKey: ["/api/fields"],
    // Best-effort: if ASP.NET backend returns PascalCase, adapt; otherwise pass through.
    select: (data: any) => data?.map(mapFieldFromApi) ?? [],
  });

  const createMutation = useMutation({
    mutationFn: (data: InsertCrop) => apiRequest("POST", "/api/crops", mapCropToApi(data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/crops"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      setDialogOpen(false);
      toast({ title: "Crop added successfully" });
    },
    onError: () => {
      toast({ title: "Failed to add crop", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: InsertCrop }) =>
      apiRequest("PATCH", `/api/crops/${id}`, mapCropToApi(data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/crops"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      setDialogOpen(false);
      setEditingCrop(undefined);
      toast({ title: "Crop updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update crop", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/crops/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/crops"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({ title: "Crop deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete crop", variant: "destructive" });
    },
  });

  const handleSubmit = (data: InsertCrop) => {
    if (editingCrop) {
      updateMutation.mutate({ id: editingCrop.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (crop: Crop) => {
    setEditingCrop(crop);
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this crop?")) {
      deleteMutation.mutate(id);
    }
  };

  const filteredCrops = crops.filter(
    (crop) =>
      crop.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      crop.variety.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getFieldName = (fieldId: string) => {
    return fields.find((f) => f.id === fieldId)?.name ?? "Unknown";
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Crops</h1>
          <p className="text-muted-foreground mt-1">
            Manage your crop plantings and track their growth
          </p>
        </div>
        <Dialog
          open={dialogOpen}
          onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) setEditingCrop(undefined);
          }}
        >
          <DialogTrigger asChild>
            <Button data-testid="button-add-crop">
              <Plus className="h-4 w-4 mr-2" />
              Add Crop
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingCrop ? "Edit Crop" : "Add New Crop"}</DialogTitle>
            </DialogHeader>
            <CropForm
              crop={editingCrop}
              fields={fields}
              onSubmit={handleSubmit}
              onCancel={() => {
                setDialogOpen(false);
                setEditingCrop(undefined);
              }}
              isSubmitting={createMutation.isPending || updateMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search crops..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
                data-testid="input-search-crops"
              />
            </div>
            <Badge variant="secondary">{filteredCrops.length} crops</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredCrops.length > 0 ? (
            <div className="rounded-lg border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Crop</TableHead>
                    <TableHead>Field</TableHead>
                    <TableHead>Planted</TableHead>
                    <TableHead>Growth Stage</TableHead>
                    <TableHead>Expected Harvest</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCrops.map((crop) => (
                    <TableRow key={crop.id} data-testid={`row-crop-${crop.id}`}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-primary/10">
                            <Leaf className="h-4 w-4 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{crop.name}</p>
                            <p className="text-sm text-muted-foreground">{crop.variety}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{getFieldName(crop.fieldId)}</TableCell>
                      <TableCell>
                        {new Date(crop.plantedDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="min-w-[180px]">
                        <GrowthStageProgress stage={crop.growthStage} />
                      </TableCell>
                      <TableCell>
                        {new Date(crop.expectedHarvestDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(crop)}
                            data-testid={`button-edit-crop-${crop.id}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(crop.id)}
                            data-testid={`button-delete-crop-${crop.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Leaf className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium mb-1">No crops found</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm
                  ? "Try adjusting your search terms"
                  : "Get started by adding your first crop"}
              </p>
              {!searchTerm && (
                <Button onClick={() => setDialogOpen(true)} data-testid="button-add-first-crop">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Crop
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
