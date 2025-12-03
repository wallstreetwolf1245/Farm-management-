import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Leaf,
  Dog,
  CheckSquare,
  DollarSign,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Clock,
  Calendar,
} from "lucide-react";
import type { DashboardStats, Task, Activity, InventoryItem } from "@shared/schema";

function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  trendValue,
  loading,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  loading?: boolean;
}) {
  return (
    <Card className="hover-elevate">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="p-2 rounded-lg bg-primary/10">
          <Icon className="h-5 w-5 text-primary" />
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-9 w-24" />
        ) : (
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold" data-testid={`stat-${title.toLowerCase().replace(/\s/g, '-')}`}>
              {value}
            </span>
            {trend && trendValue && (
              <span
                className={`flex items-center text-xs font-medium ${
                  trend === "up"
                    ? "text-green-600 dark:text-green-400"
                    : trend === "down"
                    ? "text-red-600 dark:text-red-400"
                    : "text-muted-foreground"
                }`}
              >
                {trend === "up" ? (
                  <TrendingUp className="h-3 w-3 mr-1" />
                ) : trend === "down" ? (
                  <TrendingDown className="h-3 w-3 mr-1" />
                ) : null}
                {trendValue}
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function TaskItem({ task }: { task: Task }) {
  const priorityClass = `priority-${task.priority}`;
  const categoryClass = `category-${task.category}`;
  const isOverdue = new Date(task.dueDate) < new Date() && task.status !== "completed";

  return (
    <div
      className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover-elevate"
      data-testid={`task-item-${task.id}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <CheckSquare
          className={`h-5 w-5 flex-shrink-0 ${
            task.status === "completed"
              ? "text-green-500"
              : isOverdue
              ? "text-red-500"
              : "text-muted-foreground"
          }`}
        />
        <div className="min-w-0">
          <p className="font-medium truncate">{task.title}</p>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="outline" className={`text-xs ${categoryClass}`}>
              {task.category}
            </Badge>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {new Date(task.dueDate).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>
      <Badge className={priorityClass}>{task.priority}</Badge>
    </div>
  );
}

function ActivityItem({ activity }: { activity: Activity }) {
  const icons: Record<string, React.ElementType> = {
    crop: Leaf,
    livestock: Dog,
    task: CheckSquare,
    inventory: AlertTriangle,
    finance: DollarSign,
    field: Calendar,
  };
  const Icon = icons[activity.type] || Calendar;

  return (
    <div className="flex items-start gap-3 p-3" data-testid={`activity-${activity.id}`}>
      <div className="p-2 rounded-lg bg-muted">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{activity.action}</p>
        <p className="text-xs text-muted-foreground truncate">{activity.description}</p>
        <p className="text-xs text-muted-foreground mt-1">
          {new Date(activity.timestamp).toLocaleString()}
        </p>
      </div>
    </div>
  );
}

function LowStockAlert({ item }: { item: InventoryItem }) {
  return (
    <div
      className="flex items-center justify-between p-3 rounded-lg bg-destructive/10"
      data-testid={`low-stock-${item.id}`}
    >
      <div className="flex items-center gap-3">
        <AlertTriangle className="h-5 w-5 text-destructive" />
        <div>
          <p className="font-medium">{item.name}</p>
          <p className="text-xs text-muted-foreground">
            {item.quantity} {item.unit} remaining
          </p>
        </div>
      </div>
      <Badge variant="destructive">Low Stock</Badge>
    </div>
  );
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/stats"],
  });

  const { data: tasks = [], isLoading: tasksLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
  });

  const { data: activities = [], isLoading: activitiesLoading } = useQuery<Activity[]>({
    queryKey: ["/api/activities"],
  });

  const { data: inventory = [], isLoading: inventoryLoading } = useQuery<InventoryItem[]>({
    queryKey: ["/api/inventory"],
  });

  const pendingTasks = tasks
    .filter((t) => t.status !== "completed")
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 5);

  const lowStockItems = inventory.filter((i) => i.quantity <= i.reorderLevel);

  const recentActivities = [...activities]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 5);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-page-title">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back! Here's an overview of your farm.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Crops"
          value={stats?.totalCrops ?? 0}
          icon={Leaf}
          trend="up"
          trendValue="+2 this week"
          loading={statsLoading}
        />
        <StatCard
          title="Active Livestock"
          value={stats?.activeLivestock ?? 0}
          icon={Dog}
          trend="neutral"
          trendValue="No change"
          loading={statsLoading}
        />
        <StatCard
          title="Pending Tasks"
          value={stats?.pendingTasks ?? 0}
          icon={CheckSquare}
          trend="down"
          trendValue="-3 completed"
          loading={statsLoading}
        />
        <StatCard
          title="Monthly Revenue"
          value={`$${(stats?.monthlyRevenue ?? 0).toLocaleString()}`}
          icon={DollarSign}
          trend="up"
          trendValue="+12%"
          loading={statsLoading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-lg">Upcoming Tasks</CardTitle>
            <Badge variant="secondary">{pendingTasks.length} pending</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            {tasksLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))
            ) : pendingTasks.length > 0 ? (
              pendingTasks.map((task) => <TaskItem key={task.id} task={task} />)
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <CheckSquare className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No pending tasks</p>
                <p className="text-sm">All caught up!</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 p-0">
            {activitiesLoading ? (
              <div className="p-4 space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : recentActivities.length > 0 ? (
              recentActivities.map((activity) => (
                <ActivityItem key={activity.id} activity={activity} />
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground p-4">
                <Calendar className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No recent activity</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-lg">Low Stock Alerts</CardTitle>
            {lowStockItems.length > 0 && (
              <Badge variant="destructive">{lowStockItems.length} items</Badge>
            )}
          </CardHeader>
          <CardContent className="space-y-3">
            {inventoryLoading ? (
              Array.from({ length: 2 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))
            ) : lowStockItems.length > 0 ? (
              lowStockItems.slice(0, 4).map((item) => (
                <LowStockAlert key={item.id} item={item} />
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <AlertTriangle className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No low stock alerts</p>
                <p className="text-sm">Inventory levels are good</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Financial Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 dark:bg-green-900/20">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/40">
                    <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
                  </div>
                  <span className="font-medium">Total Income</span>
                </div>
                <span className="text-lg font-bold text-green-600 dark:text-green-400" data-testid="stat-income">
                  ${(stats?.monthlyRevenue ?? 0).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-red-50 dark:bg-red-900/20">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/40">
                    <TrendingDown className="h-5 w-5 text-red-600 dark:text-red-400" />
                  </div>
                  <span className="font-medium">Total Expenses</span>
                </div>
                <span className="text-lg font-bold text-red-600 dark:text-red-400" data-testid="stat-expenses">
                  ${(stats?.monthlyExpenses ?? 0).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg bg-primary/10 border-2 border-primary/20">
                <span className="font-semibold">Net Profit</span>
                <span className="text-xl font-bold text-primary" data-testid="stat-profit">
                  ${((stats?.monthlyRevenue ?? 0) - (stats?.monthlyExpenses ?? 0)).toLocaleString()}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
