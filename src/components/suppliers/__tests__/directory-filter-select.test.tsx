// @vitest-environment jsdom
import { useState } from 'react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DirectoryFilterSelect } from '../directory-filter-select';

const PAYMENT_OPTIONS = [
  { value: 'card', label: 'Credit / debit card', count: 75 },
  { value: 'crypto', label: 'Crypto', count: 27 },
  { value: 'zelle', label: 'Zelle', count: 30 },
];

function MultiHarness() {
  const [values, setValues] = useState<readonly string[]>([]);
  return (
    <>
      <DirectoryFilterSelect
        multiple
        label="Payment method"
        anyLabel="All payment methods"
        icon={null}
        options={PAYMENT_OPTIONS}
        value={values}
        onChange={setValues}
      />
      <output aria-label="selected">{values.join(',')}</output>
    </>
  );
}

const trigger = () => screen.getByRole('combobox', { name: 'Payment method' });
const option = (name: string) => screen.getByRole('option', { name: new RegExp(name) });
const selected = () => screen.getByLabelText('selected').textContent;

describe('DirectoryFilterSelect, multiple', () => {
  beforeAll(() => {
    // jsdom has no layout, so it leaves scrollIntoView out; the component calls it to keep the highlighted row in view.
    Element.prototype.scrollIntoView = () => {};
  });
  afterEach(cleanup);

  it('ticks several options, keeps the list open, and summarises them on the trigger', () => {
    render(<MultiHarness />);
    fireEvent.click(trigger());
    fireEvent.click(option('Zelle'));
    fireEvent.click(option('Crypto'));

    expect(screen.getByRole('listbox')).toBeVisible();
    // Stored in list order, whatever order they were ticked in.
    expect(selected()).toBe('crypto,zelle');
    expect(option('Crypto')).toHaveAttribute('aria-selected', 'true');
    expect(option('All payment methods')).toHaveAttribute('aria-selected', 'false');
    expect(trigger()).toHaveTextContent('Crypto + 1 more');
  });

  it('unticks an option when it is clicked again', () => {
    render(<MultiHarness />);
    fireEvent.click(trigger());
    fireEvent.click(option('Zelle'));
    fireEvent.click(option('Zelle'));

    expect(selected()).toBe('');
    expect(trigger()).toHaveTextContent('All payment methods');
  });

  it('clears every tick from the "All" option and closes the list', () => {
    render(<MultiHarness />);
    fireEvent.click(trigger());
    fireEvent.click(option('Zelle'));
    fireEvent.click(option('Credit / debit card'));
    fireEvent.click(option('All payment methods'));

    expect(selected()).toBe('');
    expect(screen.getByRole('listbox', { hidden: true })).not.toBeVisible();
  });

  it('toggles from the keyboard without closing', () => {
    render(<MultiHarness />);
    const button = trigger();
    fireEvent.keyDown(button, { key: 'ArrowDown' });
    fireEvent.keyDown(button, { key: 'ArrowDown' });
    fireEvent.keyDown(button, { key: 'Enter' });

    expect(selected()).toBe('card');
    expect(screen.getByRole('listbox')).toBeVisible();
  });
});
