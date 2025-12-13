import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { mapInventoryFromApi, mapInventoryToApi } from "@/lib/apiAdapters";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  Pencil,
  Trash2,
  Package,
  Search,
  Minus,
  AlertTriangle,
} from "lucide-react";
import type { InventoryItem, InsertInventory } from "@shared/schema";

const inventoryCategories = [
  { value: "seeds", label: "Seeds", icon: "🌱" },
  { value: "feed", label: "Feed", icon: "🌾" },
  { value: "equipment", label: "Equipment", icon: "🔧" },
  { value: "supplies", label: "Supplies", icon: "📦" },
  { value: "fertilizer", label: "Fertilizer", icon: "🧪" },
  { value: "pesticide", label: "Pesticide", icon: "🧴" },
];

function InventoryForm({
  item,
  onSubmit,
  onCancel,
  isSubmitting,
}: {
  item?: InventoryItem;
  onSubmit: (data: InsertInventory) => void;
  onCancel: () => void;
  isSubmitting: boolean;
}) {
  const [formData, setFormData] = useState<InsertInventory>({
    name: item?.name ?? "",
    category: item?.category ?? "supplies",
    quantity: item?.quantity ?? 0,
    unit: item?.unit ?? "",
    reorderLevel: item?.reorderLevel ?? 10,
    notes: item?.notes ?? "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Item Name</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="e.g., Tomato Seeds"
          required
          data-testid="input-inventory-name"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select
            value={formData.category}
            onValueChange={(value: InsertInventory["category"]) =>
              setFormData({ ...formData, category: value })
            }
          >
            <SelectTrigger data-testid="select-inventory-category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {inventoryCategories.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  <span className="flex items-center gap-2">
                    <span>{cat.icon}</span>
                    {cat.label}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="unit">Unit</Label>
          <Input
            id="unit"
            value={formData.unit}
            onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
            placeholder="e.g., bags, lbs, pcs"
            required
            data-testid="input-inventory-unit"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="quantity">Current Quantity</Label>
          <Input
            id="quantity"
            type="number"
            min="0"
            value={formData.quantity}
            onChange={(e) =>
              setFormData({ ...formData, quantity: Number(e.target.value) })
            }
            required
            data-testid="input-inventory-quantity"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="reorderLevel">Reorder Level</Label>
          <Input
            id="reorderLevel"
            type="number"
            min="0"
            value={formData.reorderLevel}
            onChange={(e) =>
              setFormData({ ...formData, reorderLevel: Number(e.target.value) })
            }
            required
            data-testid="input-inventory-reorder"
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Additional notes..."
          className="min-h-[80px]"
          data-testid="input-inventory-notes"
        />
      </div>
      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} data-testid="button-cancel">
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting} data-testid="button-submit-inventory">
          {isSubmitting ? "Saving..." : item ? "Update Item" : "Add Item"}
        </Button>
      </div>
    </form>
  );
}

function QuickAdjust({
  item,
  onAdjust,
}: {
  item: InventoryItem;
  onAdjust: (id: string, change: number) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <Button
        variant="outline"
        size="icon"
        className="h-7 w-7"
        onClick={() => onAdjust(item.id, -1)}
        disabled={item.quantity <= 0}
        data-testid={`button-decrease-${item.id}`}
      >
        <Minus className="h-3 w-3" />
      </Button>
      <span className="w-12 text-center font-medium">{item.quantity}</span>
      <Button
        variant="outline"
        size="icon"
        className="h-7 w-7"
        onClick={() => onAdjust(item.id, 1)}
        data-testid={`button-increase-${item.id}`}
      >
        <Plus className="h-3 w-3" />
      </Button>
    </div>
  );
}

export default function InventoryPage() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | undefined>();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const { data: inventory = [], isLoading } = useQuery<InventoryItem[]>({
    queryKey: ["/api/inventory"],
    select: (data) => data?.map(mapInventoryFromApi) ?? [],
  });

  const createMutation = useMutation({
    mutationFn: (data: InsertInventory) => apiRequest("POST", "/api/inventory", mapInventoryToApi(data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      setDialogOpen(false);
      toast({ title: "Item added successfully" });
    },
    onError: () => {
      toast({ title: "Failed to add item", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: InsertInventory }) =>
      apiRequest("PATCH", `/api/inventory/${id}`, mapInventoryToApi(data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      setDialogOpen(false);
      setEditingItem(undefined);
      toast({ title: "Item updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update item", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/inventory/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({ title: "Item deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete item", variant: "destructive" });
    },
  });

  const handleSubmit = (data: InsertInventory) => {
    if (editingItem) {
      const merged: InsertInventory = {
        name: data.name ?? editingItem.name,
        category: data.category ?? editingItem.category,
        quantity: data.quantity ?? editingItem.quantity,
        unit: data.unit ?? editingItem.unit,
        reorderLevel: data.reorderLevel ?? editingItem.reorderLevel,
        notes: data.notes ?? editingItem.notes,
      };
      updateMutation.mutate({ id: editingItem.id, data: merged });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (item: InventoryItem) => {
    setEditingItem(item);
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this item?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleQuickAdjust = (id: string, change: number) => {
    const item = inventory.find((i) => i.id === id);
    if (item) {
      const merged: InsertInventory = {
        name: item.name,
        category: item.category,
        quantity: Math.max(0, item.quantity + change),
        unit: item.unit,
        reorderLevel: item.reorderLevel,
        notes: item.notes,
      };
      updateMutation.mutate({ id, data: merged });
    }
  };

  const filterInventory = (items: InventoryItem[]) => {
    let filtered = items;

    if (activeTab !== "all") {
      filtered = filtered.filter((i) => i.category === activeTab);
    }

    if (searchTerm) {
      filtered = filtered.filter((i) =>
        i.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return filtered;
  };

  const filteredInventory = filterInventory(inventory);
  const lowStockCount = inventory.filter((i) => i.quantity <= i.reorderLevel).length;

  const getCategoryIcon = (category: string) => {
    return inventoryCategories.find((c) => c.value === category)?.icon ?? "📦";
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Inventory</h1>
          <p className="text-muted-foreground mt-1">
            Track your farm supplies and equipment
          </p>
        </div>
        <Dialog
          open={dialogOpen}
          onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) setEditingItem(undefined);
          }}
        >
          <DialogTrigger asChild>
            <Button data-testid="button-add-inventory">
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingItem ? "Edit Item" : "Add New Item"}</DialogTitle>
            </DialogHeader>
            <InventoryForm
              item={editingItem}
              onSubmit={handleSubmit}
              onCancel={() => {
                setDialogOpen(false);
                setEditingItem(undefined);
              }}
              isSubmitting={createMutation.isPending || updateMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>

      {lowStockCount > 0 && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              <div>
                <p className="font-medium text-destructive">
                  {lowStockCount} item{lowStockCount > 1 ? "s" : ""} running low
                </p>
                <p className="text-sm text-muted-foreground">
                  Check your inventory levels and reorder as needed
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <TabsList className="flex-wrap h-auto">
            <TabsTrigger value="all" data-testid="tab-all">All</TabsTrigger>
            {inventoryCategories.map((cat) => (
              <TabsTrigger key={cat.value} value={cat.value} data-testid={`tab-${cat.value}`}>
                <span className="mr-1">{cat.icon}</span>
                {cat.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <div className="relative flex-1 max-w-sm ml-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search inventory..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
              data-testid="input-search-inventory"
            />
          </div>
        </div>

        <TabsContent value={activeTab} className="mt-6">
          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-4 space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-14 w-full" />
                  ))}
                </div>
              ) : filteredInventory.length > 0 ? (
                <div className="rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead>Item</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead className="text-center">Quantity</TableHead>
                        <TableHead>Reorder Level</TableHead>
                        <TableHead>Last Updated</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredInventory.map((item) => {
                        const isLowStock = item.quantity <= item.reorderLevel;
                        return (
                          <TableRow
                            key={item.id}
                            className={isLowStock ? "bg-destructive/5" : ""}
                            data-testid={`row-inventory-${item.id}`}
                          >
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <span className="text-xl">{getCategoryIcon(item.category)}</span>
                                <div>
                                  <p className="font-medium">{item.name}</p>
                                  {item.notes && (
                                    <p className="text-xs text-muted-foreground line-clamp-1">
                                      {item.notes}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary" className="capitalize">
                                {item.category}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center justify-center gap-2">
                                <QuickAdjust item={item} onAdjust={handleQuickAdjust} />
                                <span className="text-sm text-muted-foreground">
                                  {item.unit}
                                </span>
                                {isLowStock && (
                                  <Badge variant="destructive" className="ml-2">
                                    Low
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              {item.reorderLevel} {item.unit}
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {new Date(item.lastUpdated).toLocaleDateString()}
                            </TableCell>
                            <TableCell>
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleEdit(item)}
                                  data-testid={`button-edit-inventory-${item.id}`}
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleDelete(item.id)}
                                  data-testid={`button-delete-inventory-${item.id}`}
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-12">
                  <Package className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-medium mb-1">No items found</h3>
                  <p className="text-muted-foreground mb-4">
                    {searchTerm || activeTab !== "all"
                      ? "Try adjusting your filters"
                      : "Get started by adding your first inventory item"}
                  </p>
                  {!searchTerm && activeTab === "all" && (
                    <Button onClick={() => setDialogOpen(true)} data-testid="button-add-first-inventory">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Your First Item
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
