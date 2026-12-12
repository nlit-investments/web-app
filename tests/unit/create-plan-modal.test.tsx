import * as React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CreatePlanModal } from '@/components/modals/create-plan-modal';
import { findMatchingPlan } from '@/app/(dashboard)/plans/plan-matching';

describe('CreatePlanModal', () => {
  it('submits the default quantity unit', () => {
    const handleCreate = vi.fn();

    render(
      <CreatePlanModal
        open
        onOpenChange={() => {}}
        onCreate={handleCreate}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /create plan/i }));

    expect(handleCreate).toHaveBeenCalledWith(
      expect.objectContaining({ quantityUnit: 'unit' })
    );
  });

  it('uses a searchable combobox for currency selection', () => {
    render(
      <CreatePlanModal
        open
        onOpenChange={() => {}}
        onCreate={() => {}}
      />
    );

    const trigger = screen.getByRole('button', { name: /usd/i });
    fireEvent.click(trigger);

    const searchInput = screen.getByPlaceholderText(/search currency/i);
    expect(searchInput).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'eur' } });
    fireEvent.click(screen.getByRole('button', { name: /eur/i }));

    expect(screen.getByRole('button', { name: /eur/i })).toBeInTheDocument();
  });

  it('submits custom asset type and name values', () => {
    const handleCreate = vi.fn();

    render(
      <CreatePlanModal
        open
        onOpenChange={() => {}}
        onCreate={handleCreate}
      />
    );

    const selects = screen.getAllByRole('combobox');
    fireEvent.click(selects[0]);
    fireEvent.click(screen.getByRole('option', { name: 'Custom asset type...' }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'My asset type' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByRole('combobox').textContent).toContain('My asset type');

    fireEvent.click(screen.getAllByRole('combobox')[1]);
    fireEvent.click(screen.getByRole('option', { name: 'Custom asset name...' }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'My asset name' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getAllByRole('combobox')[1].textContent).toContain('My asset name');
    fireEvent.click(screen.getByRole('button', { name: /create plan/i }));

    expect(handleCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        assetType: 'My asset type',
        assetName: 'My asset name',
      })
    );
  });

  it('matches existing plans when the asset and cycle settings are the same', () => {
    const plans = [
      {
        id: 'plan-1',
        userId: 'user-1',
        assetType: 'Crypto',
        assetName: 'BTC',
        cycle: 12,
        cycleUnit: 'month',
        cycleAmount: 2500,
        quantityUnit: 'unit',
        cycleCurrency: 'USD',
        positionClosed: false,
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      },
    ];

    expect(
      findMatchingPlan(plans, {
        assetType: 'crypto',
        assetName: ' BTC ',
        cycleUnit: 'MONTH',
        quantityUnit: 'unit',
        cycleCurrency: 'usd',
      })
    ).toMatchObject({ id: 'plan-1' });
  });
});
