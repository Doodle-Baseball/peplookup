'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { CheckIcon, ChevronDownIcon } from '@/components/icons/icons';
import type { FilterOption } from '@/lib/supplier-directory-filters';

type SelectionProps =
  | {
      multiple?: false;
      /** The chosen option's value; empty means no filter. */
      value: string;
      onChange: (value: string) => void;
    }
  | {
      /** Lets the visitor tick several options; the list stays open while they do. */
      multiple: true;
      /** The ticked options' values; empty means no filter. */
      value: readonly string[];
      onChange: (value: string[]) => void;
    };

/**
 * One field of the /supplier filter panel: a labelled listbox whose first
 * option ("Any …" / "All …") clears the filter. A custom listbox rather than a
 * native <select>, because the browser draws a native option list in OS colours
 * the theme can't reach.
 */
export function DirectoryFilterSelect(
  props: {
    label: string;
    icon: ReactNode;
    /** Text for the first option, which clears the filter. */
    anyLabel: string;
    options: readonly FilterOption[];
    /** An optional picture before each choice's label in the open list, e.g. a country's flag. */
    optionIcon?: (value: string) => ReactNode;
  } & SelectionProps,
) {
  const { label, icon, anyLabel, options, optionIcon } = props;
  const allOptions: readonly { value: string; label: string; hint?: string; count?: number }[] = [
    { value: '', label: anyLabel },
    ...options,
  ];
  const selectedValues: readonly string[] = props.multiple ? props.value : props.value ? [props.value] : [];
  const isActive = selectedValues.length > 0;
  const isSelected = (index: number) =>
    index === 0 ? !isActive : selectedValues.includes(allOptions[index]?.value ?? '');
  const selectedIndex = Math.max(
    0,
    allOptions.findIndex((option, index) => index > 0 && selectedValues.includes(option.value)),
  );
  const selectedLabels = allOptions.filter((option, index) => index > 0 && isSelected(index)).map((o) => o.label);
  const triggerLabel =
    selectedLabels.length === 0
      ? anyLabel
      : selectedLabels.length === 1
        ? selectedLabels[0]
        : `${selectedLabels[0]} + ${selectedLabels.length - 1} more`;
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(selectedIndex);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const labelId = useId();
  const listboxId = useId();
  const optionId = (index: number) => `${listboxId}-option-${index}`;

  // Long lists scroll, so keep the keyboard-highlighted option in view.
  useEffect(() => {
    if (!isOpen) return;
    document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: 'nearest' });
  }, [isOpen, activeIndex]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!isOpen) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', closeOnOutsideClick);
    return () => document.removeEventListener('mousedown', closeOnOutsideClick);
  }, [isOpen]);

  const open = () => {
    setActiveIndex(selectedIndex);
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const choose = (index: number) => {
    const chosen = allOptions[index]?.value ?? '';
    if (!props.multiple) {
      close();
      if (chosen !== props.value) props.onChange(chosen);
      return;
    }
    if (index === 0) {
      close();
      if (isActive) props.onChange([]);
      return;
    }
    // Ticking toggles one option and keeps the list open for the next; the
    // result is kept in list order so the trigger's label reads predictably.
    const next = selectedValues.includes(chosen)
      ? selectedValues.filter((value) => value !== chosen)
      : [...selectedValues, chosen];
    props.onChange(options.map((option) => option.value).filter((value) => next.includes(value)));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!isOpen) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault();
        open();
      }
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex((index) => Math.min(allOptions.length - 1, index + 1));
        return;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex((index) => Math.max(0, index - 1));
        return;
      case 'Home':
        event.preventDefault();
        setActiveIndex(0);
        return;
      case 'End':
        event.preventDefault();
        setActiveIndex(allOptions.length - 1);
        return;
      case 'Enter':
      case ' ':
        event.preventDefault();
        choose(activeIndex);
        return;
      case 'Escape':
        event.preventDefault();
        setIsOpen(false);
        return;
      case 'Tab':
        setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative min-w-0">
      <span id={labelId} className="mb-1.5 block text-micro font-bold uppercase text-muted">
        {label}
      </span>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-activedescendant={isOpen ? optionId(activeIndex) : undefined}
        data-active={isActive}
        onClick={() => (isOpen ? setIsOpen(false) : open())}
        onKeyDown={handleKeyDown}
        className={cn(
          'filter-field-3d group flex h-12 w-full items-center gap-3 rounded-chip border pl-2 pr-3 text-left',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
          isActive || isOpen ? 'border-accent' : 'border-line hover:border-accent',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'filter-icon-pop flex h-8 w-8 shrink-0 items-center justify-center rounded-chip shadow-card transition-colors duration-200',
            isActive
              ? 'bg-accent text-surface-raised'
              : 'bg-accent-tint text-accent-strong group-hover:bg-accent group-hover:text-surface-raised',
          )}
        >
          {icon}
        </span>
        <span
          className={cn(
            'min-w-0 flex-1 truncate text-sm font-bold',
            isActive ? 'text-accent-strong' : 'text-content',
          )}
        >
          {triggerLabel}
        </span>
        <ChevronDownIcon
          className={cn(
            'h-4 w-4 shrink-0 transition-transform duration-200',
            isActive ? 'text-accent-strong' : 'text-muted group-hover:text-accent-strong',
            isOpen && 'rotate-180',
          )}
        />
      </button>

      {/* Every list is short enough to show whole, so none of them scrolls. */}
      <div hidden={!isOpen} className="filter-menu-enter absolute left-0 right-0 top-full z-30 pt-2">
        <ul
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          aria-multiselectable={props.multiple || undefined}
          className="rounded-card border border-line bg-surface-raised p-1.5 shadow-lift"
        >
          {allOptions.map((option, index) => {
            const isOptionSelected = isSelected(index);
            const isHighlighted = index === activeIndex;
            return (
              <li
                key={option.value || 'any'}
                id={optionId(index)}
                role="option"
                aria-selected={isOptionSelected}
                onMouseEnter={() => setActiveIndex(index)}
                // Keep focus on the trigger so the click isn't lost to a blur.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(index)}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-chip px-3 py-2.5 text-sm transition-colors',
                  isHighlighted ? 'bg-accent-tint text-accent-strong' : 'text-content',
                  isOptionSelected ? 'font-bold' : 'font-semibold',
                  // The "Any …" row resets the filter, so a rule sets it apart from the choices.
                  index === 0 && allOptions.length > 1 && 'mb-1.5 rounded-b-none border-b border-line pb-3',
                )}
              >
                {props.multiple ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
                      isOptionSelected ? 'border-accent bg-accent text-surface-raised' : 'border-line bg-surface-raised',
                    )}
                  >
                    <CheckIcon className={cn('h-3 w-3', !isOptionSelected && 'invisible')} />
                  </span>
                ) : (
                  <CheckIcon
                    aria-hidden="true"
                    className={cn('h-4 w-4 shrink-0 text-accent-strong', !isOptionSelected && 'invisible')}
                  />
                )}
                {optionIcon ? (
                  // Every row keeps the slot, even "Any …", so the labels stay in one column.
                  <span aria-hidden="true" className="flex h-5 w-6 shrink-0 items-center justify-center">
                    {index > 0 ? optionIcon(option.value) : null}
                  </span>
                ) : null}
                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                {option.hint ? (
                  <span
                    className={cn(
                      'shrink-0 whitespace-nowrap text-xs font-medium',
                      isHighlighted ? 'text-accent-strong' : 'text-muted',
                    )}
                  >
                    {option.hint}
                  </span>
                ) : null}
                {option.count !== undefined ? (
                  <span
                    className={cn(
                      'min-w-7 shrink-0 rounded-pill px-2 py-0.5 text-center text-xs font-bold',
                      isOptionSelected ? 'bg-accent text-surface-raised' : 'bg-surface-sunken text-muted',
                    )}
                  >
                    {option.count}
                  </span>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
