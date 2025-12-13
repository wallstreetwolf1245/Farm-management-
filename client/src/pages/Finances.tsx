import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { mapFinanceFromApi, mapFinanceToApi, mapCropFromApi, mapLivestockFromApi } from "@/lib/apiAdapters";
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
import {
  Plus,
  Pencil,
  Trash2,
  DollarSign,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { FinanceRecord, InsertFinance, Crop, Livestock } from "@shared/schema";

const incomeCategories = [
  "Crop Sales",
  "Livestock Sales",
  "Dairy Products",
  "Eggs",
  "Produce",
  "Equipment Rental",
  "Grants",
  "Other Income",
];

const expenseCategories = [
  "Seeds & Plants",
  "Feed",
  "Fertilizer",
  "Pesticides",
  "Equipment",
  "Fuel",
  "Labor",
  "Veterinary",
  "Utilities",
  "Insurance",
  "Repairs",
  "Other Expenses",
];

function FinanceForm({
  record,
  crops,
  livestock,
  onSubmit,
  onCancel,
  isSubmitting,
}: {
  record?: FinanceRecord;
  crops: Crop[];
  livestock: Livestock[];
  onSubmit: (data: InsertFinance) => void;
  onCancel: () => void;
  isSubmitting: boolean;
}) {
  const [formData, setFormData] = useState<InsertFinance>({
    type: record?.type ?? "income",
    category: record?.category ?? "",
    amount: record?.amount ?? 0,
    date: record?.date ?? new Date().toISOString().split("T")[0],
    description: record?.description ?? "",
    relatedCropId: record?.relatedCropId ?? undefined,
    relatedLivestockId: record?.relatedLivestockId ?? undefined,
  });

  const categories = formData.type === "income" ? incomeCategories : expenseCategories;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Type</Label>
        <div className="flex gap-2">
          <Button
            type="button"
            variant={formData.type === "income" ? "default" : "outline"}
            className="flex-1"
            onClick={() => setFormData({ ...formData, type: "income", category: "" })}
            data-testid="button-type-income"
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            Income
          </Button>
          <Button
            type="button"
            variant={formData.type === "expense" ? "default" : "outline"}
            className="flex-1"
            onClick={() => setFormData({ ...formData, type: "expense", category: "" })}
            data-testid="button-type-expense"
          >
            <TrendingDown className="h-4 w-4 mr-2" />
            Expense
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select
            value={formData.category}
            onValueChange={(value) => setFormData({ ...formData, category: value })}
          >
            <SelectTrigger data-testid="select-finance-category">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="amount">Amount ($)</Label>
          <Input
            id="amount"
            type="number"
            min="0.01"
            step="0.01"
            value={formData.amount}
            onChange={(e) =>
              setFormData({ ...formData, amount: Number(e.target.value) })
            }
            required
            data-testid="input-finance-amount"
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="date">Date</Label>
        <Input
          id="date"
          type="date"
          value={formData.date}
          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          required
          data-testid="input-finance-date"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Transaction details..."
          className="min-h-[80px]"
          data-testid="input-finance-description"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="relatedCrop">Related Crop (Optional)</Label>
          <Select
            value={formData.relatedCropId ?? "none"}
            onValueChange={(value) =>
              setFormData({ ...formData, relatedCropId: value === "none" ? undefined : value })
            }
          >
            <SelectTrigger data-testid="select-finance-crop">
              <SelectValue placeholder="Select crop" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              {crops.map((crop) => (
                <SelectItem key={crop.id} value={crop.id}>
                  {crop.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="relatedLivestock">Related Animal (Optional)</Label>
          <Select
            value={formData.relatedLivestockId ?? "none"}
            onValueChange={(value) =>
              setFormData({
                ...formData,
                relatedLivestockId: value === "none" ? undefined : value,
              })
            }
          >
            <SelectTrigger data-testid="select-finance-livestock">
              <SelectValue placeholder="Select animal" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              {livestock.map((animal) => (
                <SelectItem key={animal.id} value={animal.id}>
                  {animal.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} data-testid="button-cancel">
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting} data-testid="button-submit-finance">
          {isSubmitting ? "Saving..." : record ? "Update Record" : "Add Record"}
        </Button>
      </div>
    </form>
  );
}

export default function FinancesPage() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<FinanceRecord | undefined>();
  const [filterType, setFilterType] = useState<"all" | "income" | "expense">("all");
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split("T")[0],
    end: new Date().toISOString().split("T")[0],
  });

  const { data: finances = [], isLoading } = useQuery<FinanceRecord[]>({
    queryKey: ["/api/finances"],
    select: (data) => data?.map(mapFinanceFromApi) ?? [],
  });

  const { data: crops = [] } = useQuery<Crop[]>({
    queryKey: ["/api/crops"],
    select: (data) => data?.map(mapCropFromApi) ?? [],
  });

  const { data: livestock = [] } = useQuery<Livestock[]>({
    queryKey: ["/api/livestock"],
    select: (data) => data?.map(mapLivestockFromApi) ?? [],
  });

  const createMutation = useMutation({
    mutationFn: (data: InsertFinance) => apiRequest("POST", "/api/finances", mapFinanceToApi(data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/finances"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      setDialogOpen(false);
      toast({ title: "Record added successfully" });
    },
    onError: () => {
      toast({ title: "Failed to add record", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: InsertFinance }) =>
      apiRequest("PATCH", `/api/finances/${id}`, mapFinanceToApi(data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/finances"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      setDialogOpen(false);
      setEditingRecord(undefined);
      toast({ title: "Record updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update record", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/finances/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/finances"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({ title: "Record deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete record", variant: "destructive" });
    },
  });

  const handleSubmit = (data: InsertFinance) => {
    if (editingRecord) {
      updateMutation.mutate({ id: editingRecord.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (record: FinanceRecord) => {
    setEditingRecord(record);
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this record?")) {
      deleteMutation.mutate(id);
    }
  };

  const filteredFinances = useMemo(() => {
    return finances
      .filter((f) => {
        const matchesType = filterType === "all" || f.type === filterType;
        const matchesDate = f.date >= dateRange.start && f.date <= dateRange.end;
        return matchesType && matchesDate;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [finances, filterType, dateRange]);

  const totals = useMemo(() => {
    const income = filteredFinances
      .filter((f) => f.type === "income")
      .reduce((sum, f) => sum + f.amount, 0);
    const expenses = filteredFinances
      .filter((f) => f.type === "expense")
      .reduce((sum, f) => sum + f.amount, 0);
    return { income, expenses, profit: income - expenses };
  }, [filteredFinances]);

  const chartData = useMemo(() => {
    const months: { [key: string]: { month: string; income: number; expenses: number } } = {};
    
    finances.forEach((f) => {
      const month = new Date(f.date).toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit",
      });
      if (!months[month]) {
        months[month] = { month, income: 0, expenses: 0 };
      }
      if (f.type === "income") {
        months[month].income += f.amount;
      } else {
        months[month].expenses += f.amount;
      }
    });

    return Object.values(months).slice(-6);
  }, [finances]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Finances</h1>
          <p className="text-muted-foreground mt-1">
            Track your farm income and expenses
          </p>
        </div>
        <Dialog
          open={dialogOpen}
          onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) setEditingRecord(undefined);
          }}
        >
          <DialogTrigger asChild>
            <Button data-testid="button-add-finance">
              <Plus className="h-4 w-4 mr-2" />
              Add Record
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingRecord ? "Edit Record" : "Add Financial Record"}
              </DialogTitle>
            </DialogHeader>
            <FinanceForm
              record={editingRecord}
              crops={crops}
              livestock={livestock}
              onSubmit={handleSubmit}
              onCancel={() => {
                setDialogOpen(false);
                setEditingRecord(undefined);
              }}
              isSubmitting={createMutation.isPending || updateMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="hover-elevate">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Income</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-total-income">
                  ${totals.income.toLocaleString()}
                </p>
              </div>
              <div className="p-3 rounded-full bg-green-100 dark:bg-green-900/30">
                <ArrowUpRight className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Expenses</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="stat-total-expenses">
                  ${totals.expenses.toLocaleString()}
                </p>
              </div>
              <div className="p-3 rounded-full bg-red-100 dark:bg-red-900/30">
                <ArrowDownRight className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Net Profit</p>
                <p
                  className={`text-2xl font-bold ${
                    totals.profit >= 0
                      ? "text-green-600 dark:text-green-400"
                      : "text-red-600 dark:text-red-400"
                  }`}
                  data-testid="stat-net-profit"
                >
                  ${totals.profit.toLocaleString()}
                </p>
              </div>
              <div className="p-3 rounded-full bg-primary/10">
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {chartData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Monthly Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend />
                  <Bar
                    dataKey="income"
                    name="Income"
                    fill="hsl(142, 50%, 45%)"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="expenses"
                    name="Expenses"
                    fill="hsl(0, 65%, 50%)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <CardTitle>Transactions</CardTitle>
            <div className="flex flex-wrap items-center gap-4">
              <Select
                value={filterType}
                onValueChange={(v) => setFilterType(v as typeof filterType)}
              >
                <SelectTrigger className="w-[140px]" data-testid="select-filter-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="expense">Expenses</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex items-center gap-2">
                <Input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) =>
                    setDateRange({ ...dateRange, start: e.target.value })
                  }
                  className="w-[140px]"
                  data-testid="input-date-start"
                />
                <span className="text-muted-foreground">to</span>
                <Input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) =>
                    setDateRange({ ...dateRange, end: e.target.value })
                  }
                  className="w-[140px]"
                  data-testid="input-date-end"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : filteredFinances.length > 0 ? (
            <div className="rounded-lg border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredFinances.map((record) => (
                    <TableRow key={record.id} data-testid={`row-finance-${record.id}`}>
                      <TableCell>
                        {new Date(record.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={record.type === "income" ? "default" : "destructive"}
                        >
                          {record.type === "income" ? (
                            <ArrowUpRight className="h-3 w-3 mr-1" />
                          ) : (
                            <ArrowDownRight className="h-3 w-3 mr-1" />
                          )}
                          {record.type}
                        </Badge>
                      </TableCell>
                      <TableCell>{record.category}</TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        {record.description || "-"}
                      </TableCell>
                      <TableCell
                        className={`text-right font-medium ${
                          record.type === "income"
                            ? "text-green-600 dark:text-green-400"
                            : "text-red-600 dark:text-red-400"
                        }`}
                      >
                        {record.type === "income" ? "+" : "-"}$
                        {record.amount.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(record)}
                            data-testid={`button-edit-finance-${record.id}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(record.id)}
                            data-testid={`button-delete-finance-${record.id}`}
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
              <DollarSign className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium mb-1">No records found</h3>
              <p className="text-muted-foreground mb-4">
                {filterType !== "all"
                  ? "Try adjusting your filters"
                  : "Get started by adding your first financial record"}
              </p>
              {filterType === "all" && (
                <Button onClick={() => setDialogOpen(true)} data-testid="button-add-first-finance">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Record
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
