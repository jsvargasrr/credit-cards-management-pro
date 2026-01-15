import { Calendar, Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { TransactionsQuery, CreditCard, TransactionStatus } from "@shared/schema";

interface TransactionsFiltersProps {
  filters: TransactionsQuery;
  cards: CreditCard[];
  onFiltersChange: (filters: TransactionsQuery) => void;
  onClear: () => void;
}

export function TransactionsFilters({ filters, cards, onFiltersChange, onClear }: TransactionsFiltersProps) {
  const hasFilters = filters.status || filters.cardId || filters.dateFrom || filters.dateTo;

  return (
    <div className="flex flex-wrap items-center gap-3 p-4 bg-muted/30 rounded-lg border">
      <Filter className="h-4 w-4 text-muted-foreground" />
      
      <div className="flex-1 flex flex-wrap items-center gap-3">
        <Select
          value={filters.status || "all"}
          onValueChange={(value) => 
            onFiltersChange({ 
              ...filters, 
              status: value === "all" ? undefined : value as TransactionStatus,
              page: 1,
            })
          }
        >
          <SelectTrigger className="w-[140px]" data-testid="select-filter-status">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="Approved">Aprobadas</SelectItem>
            <SelectItem value="Declined">Rechazadas</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.cardId || "all"}
          onValueChange={(value) => 
            onFiltersChange({ 
              ...filters, 
              cardId: value === "all" ? undefined : value,
              page: 1,
            })
          }
        >
          <SelectTrigger className="w-[180px]" data-testid="select-filter-card">
            <SelectValue placeholder="Tarjeta" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las tarjetas</SelectItem>
            {cards.map((card) => (
              <SelectItem key={card.id} value={card.id}>
                {card.alias} •••• {card.last4}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <Input
            type="date"
            placeholder="Desde"
            value={filters.dateFrom || ""}
            onChange={(e) => 
              onFiltersChange({ ...filters, dateFrom: e.target.value || undefined, page: 1 })
            }
            className="w-[150px]"
            data-testid="input-filter-from"
          />
          <span className="text-muted-foreground">-</span>
          <Input
            type="date"
            placeholder="Hasta"
            value={filters.dateTo || ""}
            onChange={(e) => 
              onFiltersChange({ ...filters, dateTo: e.target.value || undefined, page: 1 })
            }
            className="w-[150px]"
            data-testid="input-filter-to"
          />
        </div>
      </div>

      {hasFilters && (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onClear}
          data-testid="button-clear-filters"
        >
          <X className="mr-1 h-4 w-4" />
          Limpiar
        </Button>
      )}
    </div>
  );
}
