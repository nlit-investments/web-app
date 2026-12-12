'use client';

import { Check, ChevronDown } from 'lucide-react';
import * as React from 'react';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export type ComboboxOption = string | { value: string; label: string };

interface ComboboxProps {
  value: string;
  onValueChange: (value: string) => void;
  options: ReadonlyArray<ComboboxOption>;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  className?: string;
  onListToggle?: (value: boolean) => void;
}

export interface ComboboxRef {
  modalOpen: boolean; // Replace with your actual method signature
}

const Combobox = React.forwardRef<ComboboxRef, ComboboxProps>((
  {
    value,
    onValueChange,
    options,
    placeholder = 'Select option',
    searchPlaceholder = 'Search...',
    emptyMessage = 'No options found',
    className,
    onListToggle,
  }: ComboboxProps,
ref) => {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState('');
  const containerRef = React.useRef<HTMLDivElement>(null);

  // Expose specific functions or values to the parent via the ref
  React.useImperativeHandle(ref, () => ({
    modalOpen: open,
  }));

  const normalizedOptions = React.useMemo(
    () =>
      options.map((option) =>
        typeof option === 'string'
          ? { value: option, label: option }
          : { value: option.value, label: option.label }
      ),
    [options]
  );

  const selectedLabel = React.useMemo(() => {
    if (!value) return placeholder;
    const match = normalizedOptions.find((option) => option.value === value);
    return match?.label ?? value;
  }, [normalizedOptions, placeholder, value]);

  const filteredOptions = React.useMemo(
    () =>
      normalizedOptions.filter((option) => {
        const haystack = `${option.label} ${option.value}`.toLowerCase();
        return haystack.includes(search.trim().toLowerCase());
      }),
    [normalizedOptions, search]
  );

  React.useEffect(() => {
    if (onListToggle) onListToggle(open);
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (containerRef.current && !containerRef.current.contains(target)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [open]);

  const handleSelect = (nextValue: string) => {
    onValueChange(nextValue);
    setSearch('');
    setOpen(false);
  };

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <button
        type="button"
        className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground transition-all duration-150 ease-out focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((current) => !current)}
      >
        <span>{selectedLabel}</span>
        <ChevronDown
          className={cn(
            'h-4 w-4 opacity-50 transition-transform duration-150 ease-out',
            open && 'rotate-180'
          )}
        />
      </button>

      <div
        className={cn(
          'absolute bottom-full z-50 mb-1 w-full overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md transition-all duration-150 ease-out origin-bottom',
          open
            ? 'scale-y-100 opacity-100'
            : 'pointer-events-none scale-y-95 opacity-0'
        )}
      >
        <div className="max-h-44 overflow-y-auto p-1">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={value === option.value}
                className={cn(
                  'relative flex w-full cursor-pointer items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none transition-colors duration-150 hover:bg-accent hover:text-accent-foreground',
                  value === option.value && 'bg-accent text-accent-foreground'
                )}
                onClick={() => handleSelect(option.value)}
              >
                <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                  {value === option.value && <Check className="h-4 w-4" />}
                </span>
                <span>{option.label}</span>
              </button>
            ))
          ) : (
            <div className="px-2 py-2 text-sm text-muted-foreground">{emptyMessage}</div>
          )}
        </div>

        <div className="border-t border-input px-2 py-2">
          <Input
            autoFocus
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={searchPlaceholder}
            className="h-8"
          />
        </div>
      </div>
    </div>
  );
})

Combobox.displayName = 'Combobox';

export default Combobox

