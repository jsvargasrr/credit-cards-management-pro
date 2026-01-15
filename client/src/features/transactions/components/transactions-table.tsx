import { format } from "date-fns";
import { es } from "date-fns/locale";
import { CheckCircle2, XCircle, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import type { Transaction } from "@shared/schema";

interface TransactionsTableProps {
  transactions: Transaction[];
  isLoading?: boolean;
}

const normalizeTransactionStatus = (status: string | number): string => {
  if (typeof status === "number") {
    return status === 1 ? "approved" : "declined";
  }
  return String(status || "").toLowerCase();
};

const StatusBadge = ({ status }: { status: string | number }) => {
  const normalized = normalizeTransactionStatus(status);
  if (normalized === "approved") {
    return (
      <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800">
        <CheckCircle2 className="mr-1 h-3 w-3" />
        Aprobada
      </Badge>
    );
  }
  return (
    <Badge variant="destructive" className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800">
      <XCircle className="mr-1 h-3 w-3" />
      Rechazada
    </Badge>
  );
};

export function TransactionsTable({ transactions, isLoading }: TransactionsTableProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[120px]">Fecha</TableHead>
              <TableHead>Descripción</TableHead>
              <TableHead className="w-[140px]">Monto</TableHead>
              <TableHead className="w-[100px]">Estado</TableHead>
              <TableHead className="w-[140px]">Tarjeta</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                <TableCell><Skeleton className="h-4 w-24" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="border rounded-lg p-12 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
          <FileText className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-medium mb-2">Sin transacciones</h3>
        <p className="text-muted-foreground">Aún no tienes transacciones registradas.</p>
      </div>
    );
  }

  return (
    <div className="border rounded-lg overflow-hidden bg-white/50 dark:bg-transparent">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-transparent dark:to-transparent border-b border-blue-100 dark:border-border">
              <TableHead className="w-[120px] text-blue-900 dark:text-muted-foreground font-semibold">Fecha</TableHead>
              <TableHead className="text-blue-900 dark:text-muted-foreground font-semibold">Descripción</TableHead>
              <TableHead className="w-[140px] text-right text-blue-900 dark:text-muted-foreground font-semibold">Monto</TableHead>
              <TableHead className="w-[120px] text-blue-900 dark:text-muted-foreground font-semibold">Estado</TableHead>
              <TableHead className="w-[140px] text-blue-900 dark:text-muted-foreground font-semibold">Tarjeta</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((transaction, index) => (
              <TableRow 
                key={transaction.id} 
                className={`hover:bg-blue-50/50 dark:hover:bg-muted/30 ${index % 2 === 0 ? 'bg-white dark:bg-transparent' : 'bg-slate-50/50 dark:bg-transparent'}`}
                data-testid={`row-transaction-${transaction.id}`}
              >
                <TableCell className="font-mono text-sm">
                  {format(new Date(transaction.createdAt), "dd MMM yyyy", { locale: es })}
                </TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium">{transaction.description}</p>
                    {transaction.declineReason && (
                      <p className="text-xs text-destructive mt-1">
                        Razón: {transaction.declineReason}
                      </p>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-right font-mono font-semibold">
                  {formatCurrency(transaction.amount)}
                </TableCell>
                <TableCell>
                  <StatusBadge status={transaction.status} />
                </TableCell>
                <TableCell className="font-mono text-sm text-muted-foreground">
                  •••• {transaction.card?.last4 || "----"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
