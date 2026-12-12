import * as React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { EditPlanModal } from '@/components/modals/edit-plan-modal';

describe('EditPlanModal', () => {
  it('prefills the editable plan fields and submits the updated values', () => {
    const handleSave = vi.fn();

    render(
      <EditPlanModal
        open
        onOpenChange={() => {}}
        initialValues={{
          assetType: 'Crypto',
          assetName: 'BTC',
          cycle: 12,
          cycleUnit: 'month',
          cycleAmount: 2500,
          quantityUnit: 'unit',
          cycleCurrency: 'USD',
        }}
        onSave={handleSave}
      />
    );

    fireEvent.change(screen.getByLabelText(/asset type/i), {
      target: { value: 'Stocks' },
    });
    fireEvent.change(screen.getByLabelText(/asset name/i), {
      target: { value: 'AAPL' },
    });
    fireEvent.change(screen.getByLabelText(/cycle/i), {
      target: { value: '6' },
    });
    fireEvent.change(screen.getByLabelText(/cycle amount/i), {
      target: { value: '3000' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));

    expect(handleSave).toHaveBeenCalledWith({
      assetType: 'Stocks',
      assetName: 'AAPL',
      cycle: 6,
      cycleUnit: 'month',
      cycleAmount: 3000,
      quantityUnit: 'unit',
      cycleCurrency: 'USD',
    });
  });
});
