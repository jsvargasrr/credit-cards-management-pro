import { SiVisa, SiMastercard } from "react-icons/si";
import { MoreVertical, Edit, Trash2, Lock, Unlock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { CreditCard } from "@shared/schema";

interface CreditCardDisplayProps {
  card: CreditCard;
  onEdit?: (card: CreditCard) => void;
  onDelete?: (card: CreditCard) => void;
  onToggleStatus?: (card: CreditCard) => void;
}

const normalizeBrand = (brand: string | number): string => {
  if (typeof brand === "number") {
    return brand === 1 ? "visa" : brand === 2 ? "mastercard" : "unknown";
  }
  return String(brand || "").toLowerCase();
};

const normalizeStatus = (status: string | number): string => {
  if (typeof status === "number") {
    return status === 1 ? "active" : "blocked";
  }
  return String(status || "").toLowerCase();
};

const getBrandColor = (brand: string | number): string => {
  const normalizedBrand = normalizeBrand(brand);
  if (normalizedBrand.includes("visa")) {
    return "from-blue-600 to-blue-800";
  }
  if (normalizedBrand.includes("master")) {
    return "from-orange-500 to-red-600";
  }
  return "from-gray-600 to-gray-800";
};

const BrandIcon = ({ brand }: { brand: string | number }) => {
  const iconClass = "h-10 w-10 text-white drop-shadow-md";
  const normalizedBrand = normalizeBrand(brand);
  
  if (normalizedBrand.includes("visa")) {
    return <SiVisa className={iconClass} />;
  }
  if (normalizedBrand.includes("master")) {
    return <SiMastercard className={iconClass} />;
  }
  return <SiVisa className={iconClass} />;
};

export function CreditCardDisplay({ card, onEdit, onDelete, onToggleStatus }: CreditCardDisplayProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <div
      className={`relative aspect-[1.586/1] w-full max-w-sm rounded-xl bg-gradient-to-br ${getBrandColor(card.brand)} p-5 text-white shadow-lg transition-transform hover:scale-[1.02]`}
      data-testid={`card-credit-${card.id}`}
    >
      <div className="flex items-start justify-between">
        <Badge
          variant={normalizeStatus(card.status) === "active" ? "default" : "secondary"}
          className={
            normalizeStatus(card.status) === "active"
              ? "bg-green-500/20 text-green-100 border-green-400/30"
              : "bg-gray-500/20 text-gray-200 border-gray-400/30"
          }
        >
          {normalizeStatus(card.status) === "active" ? "Activa" : "Bloqueada"}
        </Badge>
        
        <div className="flex items-center gap-2">
          <BrandIcon brand={card.brand} />
          {(onEdit || onDelete || onToggleStatus) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-white/70 hover:text-white hover:bg-white/10"
                  data-testid={`button-card-menu-${card.id}`}
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {onToggleStatus && (
                  <DropdownMenuItem 
                    onClick={() => onToggleStatus(card)} 
                    data-testid={`button-toggle-status-${card.id}`}
                  >
                    {normalizeStatus(card.status) === "active" ? (
                      <>
                        <Lock className="mr-2 h-4 w-4" />
                        Bloquear
                      </>
                    ) : (
                      <>
                        <Unlock className="mr-2 h-4 w-4" />
                        Desbloquear
                      </>
                    )}
                  </DropdownMenuItem>
                )}
                {onEdit && (
                  <DropdownMenuItem onClick={() => onEdit(card)} data-testid={`button-edit-card-${card.id}`}>
                    <Edit className="mr-2 h-4 w-4" />
                    Editar
                  </DropdownMenuItem>
                )}
                {onDelete && (
                  <DropdownMenuItem 
                    onClick={() => onDelete(card)} 
                    className="text-destructive focus:text-destructive"
                    data-testid={`button-delete-card-${card.id}`}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Eliminar
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      <div className="absolute bottom-5 left-5 right-5">
        <div className="mb-4">
          <p className="font-mono text-xl tracking-wider">•••• •••• •••• {card.last4}</p>
        </div>
        
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs text-white/60 uppercase mb-1">Alias</p>
            <p className="font-medium truncate max-w-[120px]">{card.alias}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-white/60 uppercase mb-1">Vence</p>
            <p className="font-mono">{String(card.expMonth).padStart(2, "0")}/{String(card.expYear).slice(-2)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-white/60 uppercase mb-1">Disponible</p>
            <p className="font-mono font-semibold">{formatCurrency(card.availableCredit)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
