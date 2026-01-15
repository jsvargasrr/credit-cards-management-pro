import { useState } from "react";
import { Plus, CreditCard, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { CreditCardDisplay } from "@/features/cards/components/credit-card-display";
import { CardForm } from "@/features/cards/components/card-form";
import { useCards, useCreateCard, useUpdateCard, useDeleteCard, useToggleCardStatus } from "@/features/cards/hooks";
import { useToast } from "@/hooks/use-toast";
import type { CreditCard as CreditCardType, CreateCardRequest } from "@shared/schema";

export default function CardsPage() {
  const { toast } = useToast();
  const { data: cards, isLoading } = useCards();
  const createCard = useCreateCard();
  const updateCard = useUpdateCard();
  const deleteCard = useDeleteCard();
  const toggleStatus = useToggleCardStatus();

  const [formOpen, setFormOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<CreditCardType | null>(null);
  const [deletingCard, setDeletingCard] = useState<CreditCardType | null>(null);

  const handleCreate = async (data: CreateCardRequest) => {
    try {
      await createCard.mutateAsync(data);
      toast({ title: "Tarjeta creada", description: "La tarjeta fue creada exitosamente." });
      setFormOpen(false);
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error instanceof Error ? error.message : "No se pudo crear la tarjeta.",
        variant: "destructive",
      });
    }
  };

  const handleUpdate = async (data: CreateCardRequest) => {
    if (!editingCard) return;
    try {
      await updateCard.mutateAsync({ id: editingCard.id, data });
      toast({ title: "Tarjeta actualizada", description: "Los cambios fueron guardados." });
      setEditingCard(null);
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error instanceof Error ? error.message : "No se pudo actualizar la tarjeta.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    if (!deletingCard) return;
    try {
      await deleteCard.mutateAsync(deletingCard.id);
      toast({ title: "Tarjeta eliminada", description: "La tarjeta fue eliminada correctamente." });
      setDeletingCard(null);
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error instanceof Error ? error.message : "No se pudo eliminar la tarjeta.",
        variant: "destructive",
      });
    }
  };

  const normalizeStatus = (status: string | number): string => {
    if (typeof status === "number") {
      return status === 1 ? "active" : "blocked";
    }
    return String(status || "").toLowerCase();
  };

  const handleToggleStatus = async (card: CreditCardType) => {
    const currentStatus = normalizeStatus(card.status);
    const newStatus = currentStatus === "active" ? 2 : 1;
    try {
      await toggleStatus.mutateAsync({ id: card.id, alias: card.alias, status: newStatus });
      toast({ 
        title: newStatus === 1 ? "Tarjeta desbloqueada" : "Tarjeta bloqueada", 
        description: newStatus === 1 
          ? "La tarjeta ahora está activa y disponible para pagos."
          : "La tarjeta ha sido bloqueada."
      });
    } catch (error) {
      toast({ 
        title: "Error", 
        description: error instanceof Error ? error.message : "No se pudo cambiar el estado de la tarjeta.",
        variant: "destructive",
      });
    }
  };

  return (
    <div>
      <PageHeader 
        title="Mis Tarjetas"
        description="Gestiona tus tarjetas de crédito"
        action={
          <Button onClick={() => setFormOpen(true)} data-testid="button-add-card">
            <Plus className="mr-2 h-4 w-4" />
            Nueva Tarjeta
          </Button>
        }
      />

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[1.586/1] rounded-xl" />
          ))}
        </div>
      ) : cards && cards.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <CreditCardDisplay
              key={card.id}
              card={card}
              onEdit={(c) => setEditingCard(c)}
              onDelete={(c) => setDeletingCard(c)}
              onToggleStatus={handleToggleStatus}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-muted mb-4">
            <CreditCard className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-medium mb-2">Sin tarjetas</h3>
          <p className="text-muted-foreground mb-6 max-w-sm">
            Aún no tienes tarjetas registradas. Agrega tu primera tarjeta para comenzar.
          </p>
          <Button onClick={() => setFormOpen(true)} data-testid="button-add-first-card">
            <Plus className="mr-2 h-4 w-4" />
            Agregar Tarjeta
          </Button>
        </div>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Nueva Tarjeta</DialogTitle>
            <DialogDescription>
              Ingresa los datos de tu tarjeta de crédito
            </DialogDescription>
          </DialogHeader>
          <CardForm
            onSubmit={handleCreate}
            onCancel={() => setFormOpen(false)}
            isLoading={createCard.isPending}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingCard} onOpenChange={(open) => !open && setEditingCard(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Tarjeta</DialogTitle>
            <DialogDescription>
              Modifica los datos de tu tarjeta
            </DialogDescription>
          </DialogHeader>
          {editingCard && (
            <CardForm
              card={editingCard}
              onSubmit={handleUpdate}
              onCancel={() => setEditingCard(null)}
              isLoading={updateCard.isPending}
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deletingCard} onOpenChange={(open) => !open && setDeletingCard(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Eliminar tarjeta
            </AlertDialogTitle>
            <AlertDialogDescription>
              ¿Estás seguro de que deseas eliminar la tarjeta "{deletingCard?.alias}"? 
              Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
