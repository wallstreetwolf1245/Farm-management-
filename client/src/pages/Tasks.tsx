import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { mapTaskFromApi, mapTaskToApi } from "@/lib/apiAdapters";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  Pencil,
  Trash2,
  CheckSquare,
  Clock,
  Calendar,
  AlertCircle,
} from "lucide-react";
import type { Task, InsertTask, Crop, Livestock } from "@shared/schema";

const priorities = [
  { value: "low", label: "Low", class: "priority-low" },
  { value: "medium", label: "Medium", class: "priority-medium" },
  { value: "high", label: "High", class: "priority-high" },
  { value: "urgent", label: "Urgent", class: "priority-urgent" },
];

const categories = [
  { value: "planting", label: "Planting", class: "category-planting" },
  { value: "harvesting", label: "Harvesting", class: "category-harvesting" },
  { value: "feeding", label: "Feeding", class: "category-feeding" },
  { value: "maintenance", label: "Maintenance", class: "category-maintenance" },
  { value: "veterinary", label: "Veterinary", class: "category-veterinary" },
  { value: "other", label: "Other", class: "category-other" },
];

const statuses = [
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "overdue", label: "Overdue" },
];

function TaskForm({
  task,
  crops,
  livestock,
  onSubmit,
  onCancel,
  isSubmitting,
}: {
  task?: Task;
  crops: Crop[];
  livestock: Livestock[];
  onSubmit: (data: InsertTask) => void;
  onCancel: () => void;
  isSubmitting: boolean;
}) {
  const [formData, setFormData] = useState<InsertTask>({
    title: task?.title ?? "",
    description: task?.description ?? "",
    dueDate: task?.dueDate ?? new Date().toISOString().split("T")[0],
    priority: task?.priority ?? "medium",
    status: task?.status ?? "pending",
    category: task?.category ?? "other",
    relatedCropId: task?.relatedCropId ?? undefined,
    relatedLivestockId: task?.relatedLivestockId ?? undefined,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="e.g., Water the tomatoes"
          required
          data-testid="input-task-title"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Task details..."
          className="min-h-[80px]"
          data-testid="input-task-description"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="dueDate">Due Date</Label>
          <Input
            id="dueDate"
            type="date"
            value={formData.dueDate}
            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
            required
            data-testid="input-task-due-date"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select
            value={formData.category}
            onValueChange={(value: InsertTask["category"]) =>
              setFormData({ ...formData, category: value })
            }
          >
            <SelectTrigger data-testid="select-task-category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="priority">Priority</Label>
          <Select
            value={formData.priority}
            onValueChange={(value: InsertTask["priority"]) =>
              setFormData({ ...formData, priority: value })
            }
          >
            <SelectTrigger data-testid="select-task-priority">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {priorities.map((p) => (
                <SelectItem key={p.value} value={p.value}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select
            value={formData.status}
            onValueChange={(value: InsertTask["status"]) =>
              setFormData({ ...formData, status: value })
            }
          >
            <SelectTrigger data-testid="select-task-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statuses.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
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
            <SelectTrigger data-testid="select-task-crop">
              <SelectValue placeholder="Select crop" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              {crops.map((crop) => (
                <SelectItem key={crop.id} value={crop.id}>
                  {crop.name} - {crop.variety}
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
            <SelectTrigger data-testid="select-task-livestock">
              <SelectValue placeholder="Select animal" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              {livestock.map((animal) => (
                <SelectItem key={animal.id} value={animal.id}>
                  {animal.name} ({animal.tagNumber})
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
        <Button type="submit" disabled={isSubmitting} data-testid="button-submit-task">
          {isSubmitting ? "Saving..." : task ? "Update Task" : "Add Task"}
        </Button>
      </div>
    </form>
  );
}

function TaskCard({
  task,
  onEdit,
  onDelete,
  onToggleComplete,
}: {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
  onToggleComplete: () => void;
}) {
  const priorityInfo = priorities.find((p) => p.value === task.priority);
  const categoryInfo = categories.find((c) => c.value === task.category);
  const isOverdue = new Date(task.dueDate) < new Date() && task.status !== "completed";
  const isCompleted = task.status === "completed";

  return (
    <Card
      className={`hover-elevate ${isCompleted ? "opacity-60" : ""}`}
      data-testid={`card-task-${task.id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Checkbox
            checked={isCompleted}
            onCheckedChange={onToggleComplete}
            className="mt-1"
            data-testid={`checkbox-task-${task.id}`}
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3
                  className={`font-semibold ${isCompleted ? "line-through text-muted-foreground" : ""}`}
                >
                  {task.title}
                </h3>
                {task.description && (
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                    {task.description}
                  </p>
                )}
              </div>
              <div className="flex gap-1 flex-shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onEdit}
                  data-testid={`button-edit-task-${task.id}`}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onDelete}
                  data-testid={`button-delete-task-${task.id}`}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <Badge className={categoryInfo?.class}>{categoryInfo?.label}</Badge>
              <Badge className={priorityInfo?.class}>{priorityInfo?.label}</Badge>
              <span
                className={`text-xs flex items-center gap-1 ${
                  isOverdue ? "text-destructive font-medium" : "text-muted-foreground"
                }`}
              >
                {isOverdue ? (
                  <AlertCircle className="h-3 w-3" />
                ) : (
                  <Clock className="h-3 w-3" />
                )}
                {new Date(task.dueDate).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function TasksPage() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [activeTab, setActiveTab] = useState("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");

  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
    select: (data) => data?.map(mapTaskFromApi) ?? [],
  });

  const { data: crops = [] } = useQuery<Crop[]>({
    queryKey: ["/api/crops"],
  });

  const { data: livestock = [] } = useQuery<Livestock[]>({
    queryKey: ["/api/livestock"],
  });

  const createMutation = useMutation({
    mutationFn: (data: InsertTask) => apiRequest("POST", "/api/tasks", mapTaskToApi(data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      setDialogOpen(false);
      toast({ title: "Task added successfully" });
    },
    onError: () => {
      toast({ title: "Failed to add task", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: InsertTask }) =>
      apiRequest("PATCH", `/api/tasks/${id}`, mapTaskToApi(data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      setDialogOpen(false);
      setEditingTask(undefined);
      toast({ title: "Task updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update task", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/tasks/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      toast({ title: "Task deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete task", variant: "destructive" });
    },
  });

  const handleSubmit = (data: InsertTask) => {
    if (editingTask) {
      if (!editingTask.id) {
        toast({ title: "Missing task id for update", variant: "destructive" });
        return;
      }
      updateMutation.mutate({ id: editingTask.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (!id) {
      toast({ title: "Missing task id for delete", variant: "destructive" });
      return;
    }
    if (confirm("Are you sure you want to delete this task?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleToggleComplete = (task: Task) => {
    if (!task.id) {
      toast({ title: "Missing task id", variant: "destructive" });
      return;
    }
    const newStatus = task.status === "completed" ? "pending" : "completed";
    updateMutation.mutate({
      id: task.id,
      data: {
        title: task.title,
        description: task.description,
        dueDate: task.dueDate,
        priority: task.priority,
        status: newStatus,
        category: task.category,
        relatedCropId: task.relatedCropId,
        relatedLivestockId: task.relatedLivestockId,
      },
    });
  };

  const filterTasks = (taskList: Task[]) => {
    let filtered = taskList;

    if (activeTab === "pending") {
      filtered = filtered.filter((t) => t.status === "pending" || t.status === "in_progress");
    } else if (activeTab === "completed") {
      filtered = filtered.filter((t) => t.status === "completed");
    } else if (activeTab === "overdue") {
      filtered = filtered.filter(
        (t) => new Date(t.dueDate) < new Date() && t.status !== "completed"
      );
    }

    if (filterCategory !== "all") {
      filtered = filtered.filter((t) => t.category === filterCategory);
    }

    return filtered.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  };

  const filteredTasks = filterTasks(tasks);
  const pendingCount = tasks.filter(
    (t) => t.status === "pending" || t.status === "in_progress"
  ).length;
  const overdueCount = tasks.filter(
    (t) => new Date(t.dueDate) < new Date() && t.status !== "completed"
  ).length;

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Tasks</h1>
          <p className="text-muted-foreground mt-1">
            Schedule and track your farm activities
          </p>
        </div>
        <Dialog
          open={dialogOpen}
          onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) setEditingTask(undefined);
          }}
        >
          <DialogTrigger asChild>
            <Button data-testid="button-add-task">
              <Plus className="h-4 w-4 mr-2" />
              Add Task
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingTask ? "Edit Task" : "Add New Task"}</DialogTitle>
            </DialogHeader>
            <TaskForm
              task={editingTask}
              crops={crops}
              livestock={livestock}
              onSubmit={handleSubmit}
              onCancel={() => {
                setDialogOpen(false);
                setEditingTask(undefined);
              }}
              isSubmitting={createMutation.isPending || updateMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <TabsList>
            <TabsTrigger value="all" data-testid="tab-all">
              All ({tasks.length})
            </TabsTrigger>
            <TabsTrigger value="pending" data-testid="tab-pending">
              Pending ({pendingCount})
            </TabsTrigger>
            <TabsTrigger value="completed" data-testid="tab-completed">
              Completed
            </TabsTrigger>
            <TabsTrigger value="overdue" data-testid="tab-overdue">
              Overdue ({overdueCount})
            </TabsTrigger>
          </TabsList>
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-[180px]" data-testid="select-filter-category">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <TabsContent value={activeTab} className="mt-6">
          {isLoading ? (
            <div className="grid gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-24 w-full rounded-lg" />
              ))}
            </div>
          ) : filteredTasks.length > 0 ? (
            <div className="grid gap-4">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={() => handleEdit(task)}
                  onDelete={() => handleDelete(task.id)}
                  onToggleComplete={() => handleToggleComplete(task)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <CheckSquare className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium mb-1">No tasks found</h3>
              <p className="text-muted-foreground mb-4">
                {activeTab !== "all" || filterCategory !== "all"
                  ? "Try adjusting your filters"
                  : "Get started by adding your first task"}
              </p>
              {activeTab === "all" && filterCategory === "all" && (
                <Button onClick={() => setDialogOpen(true)} data-testid="button-add-first-task">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Task
                </Button>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
