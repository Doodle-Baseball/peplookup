// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { PaymentModalContent } from '@/components/supplier-card/payment-modal-content';

const METHODS = ['Visa', 'Mastercard', 'American Express', 'Discover', 'Apple Pay', 'Google Pay'];

function methodList(paymentMethods: readonly string[], twoColumnsFrom?: number) {
  render(
    <PaymentModalContent
      supplierName="Example"
      supplierSlug="example"
      paymentMethods={paymentMethods}
      twoColumnsFrom={twoColumnsFrom}
    />,
  );
  return screen.getByRole('list');
}

afterEach(cleanup);

describe('PaymentModalContent', () => {
  it('splits into two columns at the threshold', () => {
    expect(methodList(METHODS, 6)).toHaveClass('grid-cols-2');
  });

  it('stays one column below the threshold', () => {
    expect(methodList(METHODS.slice(0, 5), 6)).not.toHaveClass('grid-cols-2');
  });

  it('stays one column when no threshold is given', () => {
    expect(methodList(METHODS)).not.toHaveClass('grid-cols-2');
  });

  it('lists every method', () => {
    methodList(METHODS, 6);
    expect(screen.getAllByRole('listitem')).toHaveLength(METHODS.length);
  });
});
