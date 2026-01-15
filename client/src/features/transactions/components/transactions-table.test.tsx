import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TransactionsTable } from './transactions-table';
import type { Transaction } from '@shared/schema';

const mockTransactions: Transaction[] = [
  {
    id: 'tx-1',
    cardId: 'card-1',
    type: 1,
    amount: 100.50,
    currency: 'USD',
    status: 1,
    description: 'Compra en tienda',
    createdAt: '2024-01-15T10:30:00Z',
    card: {
      id: 'card-1',
      alias: 'Visa Personal',
      brand: 1,
      last4: '1234',
      creditLimit: 5000,
      availableCredit: 3000,
      expMonth: 12,
      expYear: 2025,
      status: 1,
    },
  },
  {
    id: 'tx-2',
    cardId: 'card-1',
    type: 1,
    amount: 50,
    currency: 'USD',
    status: 2,
    description: 'Pago rechazado',
    declineReason: 'Fondos insuficientes',
    createdAt: '2024-01-14T15:00:00Z',
    card: {
      id: 'card-1',
      alias: 'Visa Personal',
      brand: 1,
      last4: '1234',
      creditLimit: 5000,
      availableCredit: 3000,
      expMonth: 12,
      expYear: 2025,
      status: 1,
    },
  },
];

describe('TransactionsTable', () => {
  it('should render transactions list', () => {
    render(<TransactionsTable transactions={mockTransactions} />);
    
    expect(screen.getByText('Compra en tienda')).toBeInTheDocument();
    expect(screen.getByText('Pago rechazado')).toBeInTheDocument();
  });

  it('should display approved status correctly', () => {
    render(<TransactionsTable transactions={[mockTransactions[0]]} />);
    expect(screen.getByText('Aprobada')).toBeInTheDocument();
  });

  it('should display declined status correctly', () => {
    render(<TransactionsTable transactions={[mockTransactions[1]]} />);
    expect(screen.getByText('Rechazada')).toBeInTheDocument();
  });

  it('should display decline reason for rejected transactions', () => {
    render(<TransactionsTable transactions={[mockTransactions[1]]} />);
    expect(screen.getByText(/Fondos insuficientes/)).toBeInTheDocument();
  });

  it('should format currency correctly', () => {
    render(<TransactionsTable transactions={[mockTransactions[0]]} />);
    expect(screen.getByText('$100.50')).toBeInTheDocument();
  });

  it('should show card last4 when card is available', () => {
    render(<TransactionsTable transactions={[mockTransactions[0]]} />);
    expect(screen.getByText('•••• 1234')).toBeInTheDocument();
  });

  it('should handle empty transactions list', () => {
    render(<TransactionsTable transactions={[]} />);
    expect(screen.getByText('Sin transacciones')).toBeInTheDocument();
  });

  it('should handle string status values', () => {
    const txWithStringStatus = { ...mockTransactions[0], status: 'Approved' as any };
    render(<TransactionsTable transactions={[txWithStringStatus]} />);
    expect(screen.getByText('Aprobada')).toBeInTheDocument();
  });

  it('should render row with correct testid', () => {
    render(<TransactionsTable transactions={[mockTransactions[0]]} />);
    expect(screen.getByTestId('row-transaction-tx-1')).toBeInTheDocument();
  });

  it('should show loading state when isLoading is true', () => {
    render(<TransactionsTable transactions={[]} isLoading={true} />);
    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  it('should show placeholder when card last4 not available', () => {
    const txWithoutCard = { ...mockTransactions[0], card: undefined };
    render(<TransactionsTable transactions={[txWithoutCard]} />);
    expect(screen.getByText('•••• ----')).toBeInTheDocument();
  });
});
