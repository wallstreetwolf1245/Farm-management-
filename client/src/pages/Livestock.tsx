import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { mapLivestockFromApi, mapLivestockToApi } from "@/lib/apiAdapters";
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
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Search, Dog, Heart, Tag, Calendar } from "lucide-react";
import type { Livestock, InsertLivestock } from "@shared/schema";

const livestockTypes = [
  { value: "cattle", label: "Cattle", icon: "🐄" },
  { value: "poultry", label: "Poultry", icon: "🐔" },
  { value: "swine", label: "Swine", icon: "🐷" },
  { value: "sheep", label: "Sheep", icon: "🐑" },
  { value: "goat", label: "Goat", icon: "🐐" },
  { value: "horse", label: "Horse", icon: "🐴" },
  { value: "other", label: "Other", icon: "🐾" },
];

const healthStatuses = [
  { value: "healthy", label: "Healthy", color: "bg-green-500" },
  { value: "sick", label: "Sick", color: "bg-red-500" },
  { value: "recovering", label: "Recovering", color: "bg-yellow-500" },
  { value: "critical", label: "Critical", color: "bg-red-700" },
];

function HealthIndicator({ status }: { status: string }) {
  const statusInfo = healthStatuses.find((s) => s.value === status);
  return (
    <div className="flex items-center gap-2">
      <span className={`w-2.5 h-2.5 rounded-full ${statusInfo?.color}`} />
      <span className="text-sm capitalize">{statusInfo?.label}</span>
    </div>
  );
}

function LivestockForm({
  livestock,
  onSubmit,
  onCancel,
  isSubmitting,
}: {
  livestock?: Livestock;
  onSubmit: (data: InsertLivestock) => void;
  onCancel: () => void;
  isSubmitting: boolean;
}) {
  const [formData, setFormData] = useState<InsertLivestock>({
    name: livestock?.name ?? "",
    type: livestock?.type ?? "cattle",
    breed: livestock?.breed ?? "",
    birthDate: livestock?.birthDate ?? new Date().toISOString().split("T")[0],
    healthStatus: livestock?.healthStatus ?? "healthy",
    notes: livestock?.notes ?? "",
    tagNumber: livestock?.tagNumber ?? "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Bessie"
            required
            data-testid="input-livestock-name"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="tagNumber">Tag Number</Label>
          <Input
            id="tagNumber"
            value={formData.tagNumber}
            onChange={(e) => setFormData({ ...formData, tagNumber: e.target.value })}
            placeholder="e.g., TAG-001"
            required
            data-testid="input-livestock-tag"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="type">Type</Label>
          <Select
            value={formData.type}
            onValueChange={(value: InsertLivestock["type"]) =>
              setFormData({ ...formData, type: value })
            }
          >
            <SelectTrigger data-testid="select-livestock-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {livestockTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="breed">Breed</Label>
          <Input
            id="breed"
            value={formData.breed}
            onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
            placeholder="e.g., Holstein"
            required
            data-testid="input-livestock-breed"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="birthDate">Birth Date</Label>
          <Input
            id="birthDate"
            type="date"
            value={formData.birthDate}
            onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
            required
            data-testid="input-livestock-birth"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="healthStatus">Health Status</Label>
          <Select
            value={formData.healthStatus}
            onValueChange={(value: InsertLivestock["healthStatus"]) =>
              setFormData({ ...formData, healthStatus: value })
            }
          >
            <SelectTrigger data-testid="select-livestock-health">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {healthStatuses.map((status) => (
                <SelectItem key={status.value} value={status.value}>
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${status.color}`} />
                    {status.label}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Additional notes about this animal..."
          className="min-h-[80px]"
          data-testid="input-livestock-notes"
        />
      </div>
      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} data-testid="button-cancel">
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting} data-testid="button-submit-livestock">
          {isSubmitting ? "Saving..." : livestock ? "Update Animal" : "Add Animal"}
        </Button>
      </div>
    </form>
  );
}

function LivestockCard({
  animal,
  onEdit,
  onDelete,
  onClick,
}: {
  animal: Livestock;
  onEdit: () => void;
  onDelete: () => void;
  onClick: () => void;
}) {
  const typeInfo = livestockTypes.find((t) => t.value === animal.type);
  const age = Math.floor(
    (Date.now() - new Date(animal.birthDate).getTime()) / (1000 * 60 * 60 * 24 * 365)
  );

  return (
    <Card
      className="hover-elevate cursor-pointer group"
      onClick={onClick}
      data-testid={`card-livestock-${animal.id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-2xl">
              {typeInfo?.icon}
            </div>
            <div>
              <h3 className="font-semibold">{animal.name}</h3>
              <p className="text-sm text-muted-foreground">
                {typeInfo?.label} - {animal.breed}
              </p>
            </div>
          </div>
          <div
            className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              variant="ghost"
              size="icon"
              onClick={onEdit}
              data-testid={`button-edit-livestock-${animal.id}`}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onDelete}
              data-testid={`button-delete-livestock-${animal.id}`}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground flex items-center gap-2">
              <Tag className="h-4 w-4" />
              {animal.tagNumber}
            </span>
            <HealthIndicator status={animal.healthStatus} />
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>{age} years old</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function LivestockDetail({
  animal,
  onClose,
}: {
  animal: Livestock;
  onClose: () => void;
}) {
  const typeInfo = livestockTypes.find((t) => t.value === animal.type);
  const age = Math.floor(
    (Date.now() - new Date(animal.birthDate).getTime()) / (1000 * 60 * 60 * 24 * 365)
  );

  return (
    <Sheet open={!!animal} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-2xl">
              {typeInfo?.icon}
            </div>
            <div>
              <p className="text-xl font-bold">{animal.name}</p>
              <p className="text-sm text-muted-foreground font-normal">
                {typeInfo?.label} - {animal.breed}
              </p>
            </div>
          </SheetTitle>
        </SheetHeader>
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Tag className="h-4 w-4" />
                <span className="text-xs">Tag Number</span>
              </div>
              <p className="font-medium">{animal.tagNumber}</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2 text-muted-foreground mb-1">
                <Heart className="h-4 w-4" />
                <span className="text-xs">Health Status</span>
              </div>
              <HealthIndicator status={animal.healthStatus} />
            </div>
          </div>
          <div className="p-3 rounded-lg bg-muted/50">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Calendar className="h-4 w-4" />
              <span className="text-xs">Birth Date & Age</span>
            </div>
            <p className="font-medium">
              {new Date(animal.birthDate).toLocaleDateString()} ({age} years old)
            </p>
          </div>
          {animal.notes && (
            <div>
              <h4 className="font-medium mb-2">Notes</h4>
              <p className="text-sm text-muted-foreground p-3 rounded-lg bg-muted/50">
                {animal.notes}
              </p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default function LivestockPage() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAnimal, setEditingAnimal] = useState<Livestock | undefined>();
  const [selectedAnimal, setSelectedAnimal] = useState<Livestock | undefined>();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");

  const { data: livestock = [], isLoading } = useQuery<Livestock[]>({
    queryKey: ["/api/livestock"],
    select: (data) => data?.map(mapLivestockFromApi) ?? [],
  });

  const createMutation = useMutation({
    mutationFn: (data: InsertLivestock) => apiRequest("POST", "/api/livestock", mapLivestockToApi(data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/livestock"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      setDialogOpen(false);
      toast({ title: "Animal added successfully" });
    },
    onError: () => {
      toast({ title: "Failed to add animal", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: InsertLivestock }) =>
      apiRequest("PATCH", `/api/livestock/${id}`, mapLivestockToApi(data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/livestock"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      setDialogOpen(false);
      setEditingAnimal(undefined);
      toast({ title: "Animal updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update animal", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/livestock/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/livestock"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({ title: "Animal deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete animal", variant: "destructive" });
    },
  });

  const handleSubmit = (data: InsertLivestock) => {
    if (editingAnimal) {
      updateMutation.mutate({ id: editingAnimal.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (animal: Livestock) => {
    setEditingAnimal(animal);
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this animal?")) {
      deleteMutation.mutate(id);
    }
  };

  const filteredLivestock = livestock.filter((animal) => {
    const matchesSearch =
      animal.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      animal.tagNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      animal.breed.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "all" || animal.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Livestock</h1>
          <p className="text-muted-foreground mt-1">
            Manage your animals and track their health
          </p>
        </div>
        <Dialog
          open={dialogOpen}
          onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) setEditingAnimal(undefined);
          }}
        >
          <DialogTrigger asChild>
            <Button data-testid="button-add-livestock">
              <Plus className="h-4 w-4 mr-2" />
              Add Animal
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingAnimal ? "Edit Animal" : "Add New Animal"}</DialogTitle>
            </DialogHeader>
            <LivestockForm
              livestock={editingAnimal}
              onSubmit={handleSubmit}
              onCancel={() => {
                setDialogOpen(false);
                setEditingAnimal(undefined);
              }}
              isSubmitting={createMutation.isPending || updateMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search animals..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
            data-testid="input-search-livestock"
          />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-[180px]" data-testid="select-filter-type">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {livestockTypes.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Badge variant="secondary" className="self-center">
          {filteredLivestock.length} animals
        </Badge>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full rounded-lg" />
          ))}
        </div>
      ) : filteredLivestock.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLivestock.map((animal) => (
            <LivestockCard
              key={animal.id}
              animal={animal}
              onEdit={() => handleEdit(animal)}
              onDelete={() => handleDelete(animal.id)}
              onClick={() => setSelectedAnimal(animal)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Dog className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-medium mb-1">No animals found</h3>
          <p className="text-muted-foreground mb-4">
            {searchTerm || filterType !== "all"
              ? "Try adjusting your filters"
              : "Get started by adding your first animal"}
          </p>
          {!searchTerm && filterType === "all" && (
            <Button onClick={() => setDialogOpen(true)} data-testid="button-add-first-livestock">
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Animal
            </Button>
          )}
        </div>
      )}

      {selectedAnimal && (
        <LivestockDetail
          animal={selectedAnimal}
          onClose={() => setSelectedAnimal(undefined)}
        />
      )}
    </div>
  );
}
