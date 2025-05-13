
import DashboardCards from "@/components/dashboard/DashboardCards";
import ShippingStatusCards from "@/components/dashboard/ShippingStatusCards";
import { useAppContext } from "@/context/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";

const Dashboard = () => {
  const { isLoading } = useAppContext();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        
        {/* Esqueleto de carregamento para os cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array(4).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
        
        {/* Esqueleto para os cards de status */}
        <div className="space-y-4">
          <Skeleton className="h-8 w-48" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array(3).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-40 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <DashboardCards />
      <ShippingStatusCards />
    </div>
  );
};

export default Dashboard;
