import {
  createContext,
  useContext,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { CloseIcon } from '../../icons/icons.generated';
import { cn } from '../../utils/cn';

export type TagSize = 'sm' | 'md' | 'lg';
export type TagVariant = 'default' | 'surface';

interface TagGroupContextValue {
  selectionMode: 'none' | 'single' | 'multiple';
  selected: Set<string>;
  toggle: (id: string) => void;
  size?: TagSize;
  variant?: TagVariant;
}
const TagGroupContext = createContext<TagGroupContextValue | null>(null);

export interface TagProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'id' | 'disabled'> {
  /** Identifies the tag inside a TagGroup. */
  id?: string;
  /** Figma `variant`: default on surfaces, surface on the page background. */
  variant?: TagVariant;
  /** Figma `size`: sm 20, md 24, lg 32. */
  size?: TagSize;
  /** Figma `icon` (shown when `showIcon`), 12px. */
  icon?: ReactNode;
  /** Figma `state=selected` when used outside a TagGroup. */
  isSelected?: boolean;
  /** Figma `state=disabled`. */
  isDisabled?: boolean;
  /** Figma `showRemove`: shows a remove button and calls this when pressed. */
  onRemove?: () => void;
}

const sizeClass: Record<TagSize, string> = {
  sm: 'px-2 py-0.5 text-xs rounded-xl',
  md: 'px-2 py-1 text-xs rounded-xl',
  lg: 'px-2.5 py-1.5 text-sm rounded-2xl',
};

/** A selectable or removable keyword, used for filters and categories. */
export function Tag({
  id,
  variant: variantProp,
  size: sizeProp,
  icon,
  isSelected: selectedProp,
  isDisabled = false,
  onRemove,
  className,
  children,
  onClick,
  ...rest
}: TagProps) {
  const group = useContext(TagGroupContext);
  const variant = variantProp ?? group?.variant ?? 'default';
  const size = sizeProp ?? group?.size ?? 'md';
  const selectable = group ? group.selectionMode !== 'none' : selectedProp !== undefined;
  const selected = group && id ? group.selected.has(id) : Boolean(selectedProp);
  const look = selected
    ? 'bg-accent-soft text-accent-soft-foreground hover:bg-accent-soft-hover'
    : variant === 'default'
      ? 'bg-default text-default-foreground hover:bg-default-hover'
      : 'bg-surface text-surface-foreground hover:bg-surface-hover';
  return (
    <span
      data-slot="tag"
      className={cn(
        'inline-flex items-center gap-1 font-medium transition-colors duration-100 motion-reduce:transition-none',
        sizeClass[size],
        look,
        'has-[button:focus-visible]:focus-ring',
        isDisabled && 'status-disabled',
        className,
      )}
    >
      <button
        type="button"
        disabled={isDisabled}
        aria-pressed={selectable ? selected : undefined}
        onClick={(e) => {
          if (group && id) group.toggle(id);
          onClick?.(e);
        }}
        className="inline-flex cursor-pointer items-center gap-1 outline-none [&_svg]:size-3 [&_svg]:shrink-0"
        {...rest}
      >
        {icon}
        {children}
      </button>
      {onRemove ? (
        <button
          type="button"
          aria-label={`Remove ${typeof children === 'string' ? children : 'tag'}`}
          disabled={isDisabled}
          onClick={onRemove}
          className="inline-flex cursor-pointer items-center rounded-full outline-none [&_svg]:size-3"
        >
          <CloseIcon />
        </button>
      ) : null}
    </span>
  );
}

export interface TagGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** none: plain tags; single: one selected at a time (filters); multiple: any number. */
  selectionMode?: 'none' | 'single' | 'multiple';
  selectedKeys?: string[];
  defaultSelectedKeys?: string[];
  onSelectionChange?: (keys: string[]) => void;
  /** Size and variant applied to every Tag inside unless a Tag sets its own. */
  size?: TagSize;
  variant?: TagVariant;
  /** Required: names the group, e.g. "Platforms". */
  'aria-label': string;
}

/** A set of Tags that filter content. Wraps with a 6px gap. */
export function TagGroup({
  selectionMode = 'single',
  selectedKeys,
  defaultSelectedKeys = [],
  onSelectionChange,
  size,
  variant,
  className,
  children,
  ...rest
}: TagGroupProps) {
  const [inner, setInner] = useState<string[]>(defaultSelectedKeys);
  const keys = selectedKeys ?? inner;
  const toggle = (id: string) => {
    let next: string[];
    if (selectionMode === 'single') next = [id];
    else if (selectionMode === 'multiple')
      next = keys.includes(id) ? keys.filter((k) => k !== id) : [...keys, id];
    else return;
    if (selectedKeys === undefined) setInner(next);
    onSelectionChange?.(next);
  };
  return (
    <TagGroupContext
      value={{
        selectionMode,
        selected: new Set(keys),
        toggle,
        ...(size ? { size } : {}),
        ...(variant ? { variant } : {}),
      }}
    >
      <div role="group" data-slot="tag-group" className={cn('flex flex-wrap gap-1.5', className)} {...rest}>
        {children}
      </div>
    </TagGroupContext>
  );
}
