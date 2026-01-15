import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { createCardSchema, type CreateCardRequest, type CreditCard } from "@shared/schema";

interface CardFormProps {
  card?: CreditCard;
  onSubmit: (data: CreateCardRequest) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 17 }, (_, i) => currentYear + i);
const months = Array.from({ length: 12 }, (_, i) => i + 1);

const brandToString = (brand: string | number | undefined): string => {
  if (typeof brand === "number") {
    return brand === 1 ? "Visa" : brand === 2 ? "Mastercard" : "Visa";
  }
  return String(brand || "Visa");
};

export function CardForm({ card, onSubmit, onCancel, isLoading }: CardFormProps) {
  const form = useForm<CreateCardRequest>({
    resolver: zodResolver(createCardSchema),
    defaultValues: {
      alias: card?.alias || "",
      brand: brandToString(card?.brand),
      last4: card?.last4 || "",
      creditLimit: card?.creditLimit || 5000,
      expMonth: card?.expMonth || new Date().getMonth() + 1,
      expYear: card?.expYear || currentYear + 3,
    },
  });

  const brandToNumber = (brand: string): number => {
    const b = brand.toLowerCase();
    if (b === "visa" || b === "1") return 1;
    if (b === "mastercard" || b === "2") return 2;
    return 1;
  };

  const handleSubmit = async (data: CreateCardRequest) => {
    const apiData = {
      ...data,
      brand: brandToNumber(data.brand),
    };
    await onSubmit(apiData as unknown as CreateCardRequest);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="alias"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Alias de la tarjeta</FormLabel>
              <FormControl>
                <Input 
                  placeholder="Ej: Mi Visa Personal" 
                  data-testid="input-card-alias"
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="brand"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Marca</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-card-brand">
                    <SelectValue placeholder="Selecciona una marca" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Visa">Visa</SelectItem>
                  <SelectItem value="Mastercard">Mastercard</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="last4"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Últimos 4 dígitos</FormLabel>
              <FormControl>
                <Input 
                  placeholder="1234" 
                  maxLength={4}
                  data-testid="input-card-last4"
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="creditLimit"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Límite de crédito (USD)</FormLabel>
              <FormControl>
                <Input 
                  type="number" 
                  min={100}
                  max={100000}
                  data-testid="input-card-limit"
                  {...field}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="expMonth"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mes de expiración</FormLabel>
                <Select 
                  onValueChange={(v) => field.onChange(Number(v))} 
                  defaultValue={String(field.value)}
                >
                  <FormControl>
                    <SelectTrigger data-testid="select-card-month">
                      <SelectValue placeholder="Mes" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {months.map((month) => (
                      <SelectItem key={month} value={String(month)}>
                        {String(month).padStart(2, "0")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="expYear"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Año de expiración</FormLabel>
                <Select 
                  onValueChange={(v) => field.onChange(Number(v))} 
                  defaultValue={String(field.value)}
                >
                  <FormControl>
                    <SelectTrigger data-testid="select-card-year">
                      <SelectValue placeholder="Año" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {years.map((year) => (
                      <SelectItem key={year} value={String(year)}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={onCancel}
            data-testid="button-cancel-card"
          >
            Cancelar
          </Button>
          <Button 
            type="submit" 
            disabled={isLoading}
            data-testid="button-save-card"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Guardando...
              </>
            ) : (
              card ? "Actualizar" : "Crear Tarjeta"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
