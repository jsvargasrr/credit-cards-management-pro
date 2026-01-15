import { Link } from "wouter";
import { CreditCard, DollarSign, History, Plus, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { TransactionsTable } from "@/features/transactions/components/transactions-table";
import { useDashboard } from "@/features/dashboard/hooks";
import { useRecentTransactions } from "@/features/transactions/hooks";
import { useAuth } from "@/features/auth/context";

const statCardColors = [
  "bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/20 dark:to-blue-900/10 border-blue-200/50 dark:border-blue-800/30",
  "bg-gradient-to-br from-emerald-50 to-emerald-100/50 dark:from-emerald-950/20 dark:to-emerald-900/10 border-emerald-200/50 dark:border-emerald-800/30",
  "bg-gradient-to-br from-violet-50 to-violet-100/50 dark:from-violet-950/20 dark:to-violet-900/10 border-violet-200/50 dark:border-violet-800/30",
];

const statIconColors = [
  "text-blue-600 dark:text-blue-400",
  "text-emerald-600 dark:text-emerald-400",
  "text-violet-600 dark:text-violet-400",
];

function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  isLoading,
  colorIndex = 0
}: { 
  title: string; 
  value: string | number; 
  icon: typeof CreditCard;
  isLoading?: boolean;
  colorIndex?: number;
}) {
  return (
    <Card className={statCardColors[colorIndex % statCardColors.length]}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className={`p-2 rounded-lg bg-white/60 dark:bg-black/20 ${statIconColors[colorIndex % statIconColors.length]}`}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <div className="text-2xl font-bold font-mono">{value}</div>
        )}
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: dashboard, isLoading: dashboardLoading } = useDashboard();
  const { data: transactions, isLoading: transactionsLoading } = useRecentTransactions(5);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div>
      <PageHeader 
        title={`Hola, ${user?.fullName?.split(" ")[0] || user?.username || "Usuario"}`}
        description="Aquí tienes un resumen de tu actividad"
      />

      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <StatCard
          title="Tarjetas Activas"
          value={dashboard?.totalCards || 0}
          icon={CreditCard}
          isLoading={dashboardLoading}
          colorIndex={0}
        />
        <StatCard
          title="Crédito Disponible"
          value={formatCurrency(dashboard?.totalAvailableCredit || 0)}
          icon={DollarSign}
          isLoading={dashboardLoading}
          colorIndex={1}
        />
        <StatCard
          title="Transacciones Recientes"
          value={dashboard?.recentTransactionsCount || 0}
          icon={History}
          isLoading={dashboardLoading}
          colorIndex={2}
        />
      </div>

      <div className="flex flex-wrap gap-3 mb-8">
        <Button asChild data-testid="button-add-card">
          <Link href="/cards">
            <Plus className="mr-2 h-4 w-4" />
            Agregar Tarjeta
          </Link>
        </Button>
        <Button variant="outline" asChild data-testid="button-make-payment">
          <Link href="/payments">
            <DollarSign className="mr-2 h-4 w-4" />
            Realizar Pago
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle>Últimas Transacciones</CardTitle>
          <Button variant="ghost" size="sm" asChild data-testid="link-view-all-transactions">
            <Link href="/transactions">
              Ver todas
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <TransactionsTable 
            transactions={transactions?.data || []} 
            isLoading={transactionsLoading}
          />
        </CardContent>
      </Card>
    </div>
  );
}
