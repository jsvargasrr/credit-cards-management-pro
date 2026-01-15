import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { TransactionsTable } from "@/features/transactions/components/transactions-table";
import { TransactionsFilters } from "@/features/transactions/components/transactions-filters";
import { Pagination } from "@/features/transactions/components/pagination";
import { useTransactions } from "@/features/transactions/hooks";
import { useCards } from "@/features/cards/hooks";
import type { TransactionsQuery } from "@shared/schema";

export default function TransactionsPage() {
  const [filters, setFilters] = useState<TransactionsQuery>({
    page: 1,
    pageSize: 10,
  });

  const { data: cards } = useCards();
  const { data: transactions, isLoading } = useTransactions(filters);

  const handleClearFilters = () => {
    setFilters({ page: 1, pageSize: 10 });
  };

  const handleExportCSV = () => {
    if (!transactions?.data) return;
    
    const headers = ["Fecha", "Descripción", "Monto", "Estado", "Tarjeta"];
    const rows = transactions.data.map((t) => [
      new Date(t.createdAt).toLocaleDateString(),
      t.description,
      t.amount.toFixed(2),
      t.status,
      t.card?.last4 || "----",
    ]);

    const csvContent = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transacciones-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader 
        title="Historial de Transacciones"
        description="Consulta todas tus transacciones"
        action={
          <Button 
            variant="outline" 
            onClick={handleExportCSV}
            disabled={!transactions?.data?.length}
            data-testid="button-export-csv"
          >
            <Download className="mr-2 h-4 w-4" />
            Exportar CSV
          </Button>
        }
      />

      <div className="space-y-4">
        <TransactionsFilters
          filters={filters}
          cards={cards || []}
          onFiltersChange={setFilters}
          onClear={handleClearFilters}
        />

        <TransactionsTable 
          transactions={transactions?.data || []} 
          isLoading={isLoading}
        />

        {transactions && (
          <Pagination
            page={transactions.page}
            totalPages={transactions.totalPages}
            totalCount={transactions.totalCount}
            pageSize={transactions.pageSize}
            onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
          />
        )}
      </div>
    </div>
  );
}
