import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
  dotColor?: string;
  icon?: React.ReactNode;
  badgeClassName?: string;
}

interface SelectMenuProps<T extends string = string> {
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  ariaLabel?: string;
  align?: 'left' | 'right';
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  triggerClassName?: string;
  menuClassName?: string;
}

export function SelectMenu<T extends string = string>({
  value,
  options,
  onChange,
  ariaLabel,
  align = 'left',
  size = 'sm',
  fullWidth = false,
  triggerClassName = '',
  menuClassName = '',
}: SelectMenuProps<T>) {
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const selected = options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const handleToggle = () => {
    if (!open && rootRef.current) {
      const rect = rootRef.current.getBoundingClientRect();
      const estimatedMenuHeight = Math.min(options.length * 36 + 12, 260);
      setOpenUpward(
        window.innerHeight - rect.bottom < estimatedMenuHeight && rect.top > estimatedMenuHeight
      );
    }
    setOpen((prev) => !prev);
  };

  const sizeClasses =
    size === 'md'
      ? 'h-9 px-3 text-xs rounded-lg'
      : 'h-8 px-2.5 text-xs rounded-lg';

  return (
    <div
      ref={rootRef}
      className={`relative inline-block ${fullWidth ? 'w-full' : ''}`}
    >
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={handleToggle}
        className={`inline-flex items-center justify-between gap-2 border font-medium transition select-none outline-none focus-visible:ring-2 focus-visible:ring-blue-500/25 ${sizeClasses} ${
          fullWidth ? 'w-full' : ''
        } ${
          selected?.badgeClassName
            ? selected.badgeClassName
            : 'border-gray-200 bg-white text-gray-800 shadow-2xs hover:border-gray-300 hover:bg-gray-50/70 dark:border-gray-700 dark:bg-[#161b22] dark:text-gray-200 dark:hover:border-gray-600 dark:hover:bg-[#1f2630]'
        } ${triggerClassName}`}
      >
        <span className="flex min-w-0 items-center gap-2 truncate">
          {selected?.dotColor && (
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: selected.dotColor }}
            />
          )}
          {selected?.icon && <span className="shrink-0">{selected.icon}</span>}
          <span className="truncate">{selected?.label}</span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 opacity-60 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={`absolute z-50 min-w-[160px] max-h-64 overflow-y-auto rounded-xl border border-gray-200 bg-white p-1 shadow-lg ring-1 ring-black/5 dark:border-gray-700 dark:bg-[#161b22] dark:ring-white/10 ${
            fullWidth ? 'w-full' : ''
          } ${openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5'} ${
            align === 'right' ? 'right-0' : 'left-0'
          } ${menuClassName}`}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                  isSelected
                    ? 'bg-gray-100 font-semibold text-gray-900 dark:bg-gray-800 dark:text-white'
                    : 'font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800/70 dark:hover:text-white'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2 truncate">
                  {opt.dotColor && (
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: opt.dotColor }}
                    />
                  )}
                  {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                  <span className="truncate">{opt.label}</span>
                </span>
                {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-gray-900 dark:text-gray-100" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
