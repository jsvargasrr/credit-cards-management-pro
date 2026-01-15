import { useState } from "react";
import { Link } from "wouter";
import { CreditCard, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { PaymentForm } from "@/features/payments/components/payment-form";
import { useCards } from "@/features/cards/hooks";
import { useCreatePayment } from "@/features/payments/hooks";
import { useToast } from "@/hooks/use-toast";
import type { PaymentRequest } from "@shared/schema";

export default function PaymentsPage() {
  const { toast } = useToast();
  const { data: cards, isLoading: cardsLoading } = useCards();
  const createPayment = useCreatePayment();
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (data: PaymentRequest) => {
    try {
      const result = await createPayment.mutateAsync(data);
      if (result.status === "Approved") {
        setIsSuccess(true);
        toast({ title: "Pago exitoso", description: "Tu pago fue procesado correctamente." });
      } else {
        toast({ 
          title: "Pago rechazado", 
          description: result.declineReason || "El pago fue rechazado.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error instanceof Error ? error.message : "No se pudo procesar el pago.",
        variant: "destructive",
      });
    }
  };

  const handleReset = () => {
    setIsSuccess(false);
  };

  if (cardsLoading) {
    return (
      <div>
        <PageHeader title="Realizar Pago" description="Procesa un nuevo pago con tu tarjeta" />
        <div className="animate-pulse space-y-4">
          <div className="h-96 rounded-lg bg-muted" />
        </div>
      </div>
    );
  }

  if (!cards || cards.length === 0) {
    return (
      <div>
        <PageHeader title="Realizar Pago" description="Procesa un nuevo pago con tu tarjeta" />
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-muted mb-4">
            <CreditCard className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-medium mb-2">No tienes tarjetas</h3>
          <p className="text-muted-foreground mb-6 max-w-sm">
            Para realizar un pago, primero necesitas registrar una tarjeta de crédito.
          </p>
          <Button asChild data-testid="button-add-card-payment">
            <Link href="/cards">
              <Plus className="mr-2 h-4 w-4" />
              Agregar Tarjeta
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Realizar Pago" description="Procesa un nuevo pago con tu tarjeta" />
      <PaymentForm
        cards={cards}
        onSubmit={handleSubmit}
        isLoading={createPayment.isPending}
        isSuccess={isSuccess}
        onReset={handleReset}
      />
    </div>
  );
}
