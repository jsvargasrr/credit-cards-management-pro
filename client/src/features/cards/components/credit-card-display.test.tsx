import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CreditCardDisplay } from './credit-card-display';
import type { CreditCard } from '@shared/schema';

const mockCard: CreditCard = {
  id: '1',
  alias: 'My Card',
  brand: 1,
  last4: '1234',
  creditLimit: 5000,
  availableCredit: 3000,
  expMonth: 12,
  expYear: 2025,
  status: 1,
};

describe('CreditCardDisplay', () => {
  it('should render card information correctly', () => {
    render(<CreditCardDisplay card={mockCard} />);

    expect(screen.getByText('My Card')).toBeInTheDocument();
    expect(screen.getByText('•••• •••• •••• 1234')).toBeInTheDocument();
    expect(screen.getByText('12/25')).toBeInTheDocument();
  });

  it('should display active status badge for status 1', () => {
    render(<CreditCardDisplay card={mockCard} />);
    expect(screen.getByText('Activa')).toBeInTheDocument();
  });

  it('should display blocked status badge for status 2', () => {
    const blockedCard = { ...mockCard, status: 2 };
    render(<CreditCardDisplay card={blockedCard} />);
    expect(screen.getByText('Bloqueada')).toBeInTheDocument();
  });

  it('should display blocked status badge for status 0', () => {
    const blockedCard = { ...mockCard, status: 0 };
    render(<CreditCardDisplay card={blockedCard} />);
    expect(screen.getByText('Bloqueada')).toBeInTheDocument();
  });

  it('should handle string status values', () => {
    const activeCard = { ...mockCard, status: 'active' as any };
    render(<CreditCardDisplay card={activeCard} />);
    expect(screen.getByText('Activa')).toBeInTheDocument();
  });

  it('should render card with correct testid', () => {
    render(<CreditCardDisplay card={mockCard} />);
    expect(screen.getByTestId('card-credit-1')).toBeInTheDocument();
  });

  it('should format currency correctly', () => {
    render(<CreditCardDisplay card={mockCard} />);
    expect(screen.getByText('$3,000.00')).toBeInTheDocument();
  });

  it('should render menu button when callbacks are provided', () => {
    const onEdit = vi.fn();
    render(<CreditCardDisplay card={mockCard} onEdit={onEdit} />);
    expect(screen.getByTestId('button-card-menu-1')).toBeInTheDocument();
  });

  it('should not render menu when no callbacks provided', () => {
    render(<CreditCardDisplay card={mockCard} />);
    expect(screen.queryByTestId('button-card-menu-1')).not.toBeInTheDocument();
  });

  it('should render menu button when onDelete is provided', () => {
    const onDelete = vi.fn();
    render(<CreditCardDisplay card={mockCard} onDelete={onDelete} />);
    expect(screen.getByTestId('button-card-menu-1')).toBeInTheDocument();
  });

  it('should render menu button when onToggleStatus is provided', () => {
    const onToggleStatus = vi.fn();
    render(<CreditCardDisplay card={mockCard} onToggleStatus={onToggleStatus} />);
    expect(screen.getByTestId('button-card-menu-1')).toBeInTheDocument();
  });

  it('should handle mastercard brand (brand 2)', () => {
    const mastercardCard = { ...mockCard, brand: 2 };
    render(<CreditCardDisplay card={mastercardCard} />);
    expect(screen.getByTestId('card-credit-1')).toBeInTheDocument();
  });

  it('should handle string brand values', () => {
    const visaCard = { ...mockCard, brand: 'visa' as any };
    render(<CreditCardDisplay card={visaCard} />);
    expect(screen.getByTestId('card-credit-1')).toBeInTheDocument();
  });
});
