import { DashboardStats } from "@/components/dashboard-stats";
import { QuickActions } from "@/components/quick-actions";
import { RequestCharts } from "@/components/request-charts";

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold font-headline">Dashboard</h1>
      <DashboardStats />
      <QuickActions />
      <RequestCharts />
    </div>
  );
}
