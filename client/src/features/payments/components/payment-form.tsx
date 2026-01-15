import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { paymentSchema, type PaymentRequest, type CreditCard } from "@shared/schema";
import { CreditCardDisplay } from "@/features/cards/components/credit-card-display";

interface PaymentFormProps {
  cards: CreditCard[];
  onSubmit: (data: PaymentRequest) => Promise<void>;
  isLoading?: boolean;
  isSuccess?: boolean;
  onReset?: () => void;
}

export function PaymentForm({ cards, onSubmit, isLoading, isSuccess, onReset }: PaymentFormProps) {
  const form = useForm<PaymentRequest>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      cardId: "",
      amount: 0,
      currency: "USD",
      description: "",
    },
  });

  const selectedCardId = form.watch("cardId");
  const selectedCard = cards.find((c) => c.id === selectedCardId);
  
  const isCardActive = (status: string | number): boolean => {
    if (typeof status === "number") {
      return status === 1;
    }
    return String(status).toLowerCase() === "active";
  };
  
  const activeCards = cards.filter((c) => isCardActive(c.status));

  const handleSubmit = async (data: PaymentRequest) => {
    await onSubmit(data);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  if (isSuccess) {
    return (
      <Card className="max-w-md mx-auto text-center">
        <CardContent className="pt-8 pb-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30 mb-4">
            <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Pago Realizado</h3>
          <p className="text-muted-foreground mb-6">Tu pago ha sido procesado exitosamente.</p>
          <Button onClick={onReset} data-testid="button-new-payment">
            Realizar otro pago
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Nuevo Pago</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="cardId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tarjeta</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-payment-card">
                          <SelectValue placeholder="Selecciona una tarjeta" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {activeCards.length === 0 ? (
                          <div className="p-4 text-center text-muted-foreground text-sm">
                            No tienes tarjetas activas
                          </div>
                        ) : (
                          activeCards.map((card) => (
                            <SelectItem key={card.id} value={card.id}>
                              <span className="flex items-center gap-2">
                                <span>{card.alias}</span>
                                <span className="text-muted-foreground">•••• {card.last4}</span>
                                <span className="text-muted-foreground">
                                  ({formatCurrency(card.availableCredit)} disponible)
                                </span>
                              </span>
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Monto (USD)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                        <Input 
                          type="number" 
                          step="0.01"
                          min="0.01"
                          max={selectedCard?.availableCredit || 999999}
                          className="pl-7 text-lg font-mono"
                          data-testid="input-payment-amount"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </div>
                    </FormControl>
                    {selectedCard && (
                      <p className="text-xs text-muted-foreground">
                        Disponible: {formatCurrency(selectedCard.availableCredit)}
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descripción</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Ej: Pago de servicios" 
                        className="resize-none"
                        maxLength={200}
                        data-testid="input-payment-description"
                        {...field} 
                      />
                    </FormControl>
                    <div className="flex justify-between">
                      <FormMessage />
                      <span className="text-xs text-muted-foreground">
                        {field.value.length}/200
                      </span>
                    </div>
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                className="w-full"
                disabled={isLoading || activeCards.length === 0}
                data-testid="button-submit-payment"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Procesando...
                  </>
                ) : (
                  "Realizar Pago"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <div className="hidden lg:block">
        <h3 className="text-lg font-medium mb-4">Vista previa de la tarjeta</h3>
        {selectedCard ? (
          <CreditCardDisplay card={selectedCard} />
        ) : (
          <div className="aspect-[1.586/1] w-full max-w-sm rounded-xl border-2 border-dashed border-muted flex items-center justify-center text-muted-foreground">
            Selecciona una tarjeta
          </div>
        )}
      </div>
    </div>
  );
}
