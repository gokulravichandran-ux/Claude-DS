import { type ReactNode, useId, useRef, useState } from 'react';
import { ArrowUpFromLineIcon, InfoIcon } from '../../icons';
import { cn } from '../../utils/cn';
import { type FileRejection, validateFiles } from '../../utils/files';
import { Button } from '../Button/Button';

/** Figma `size`: md (empty state, centred) or sm (one row, under a filled media grid). */
export type DropzoneSize = 'md' | 'sm';
/** Figma `state`. `drag-over` is set while files are dragged over the area. */
export type DropzoneState = 'default' | 'drag-over' | 'error';

export interface DropzoneProps {
  /** Figma `size`. */
  size?: DropzoneSize;
  /** MIME types or extensions: `["image/jpeg", "image/png", "video/mp4"]`. */
  accept?: string[];
  /** Largest file in bytes. */
  maxSize?: number;
  /** Most files in total, counting `currentCount`. */
  maxFiles?: number;
  /** Files already added, for `maxFiles`. */
  currentCount?: number;
  /** Allow several files at once. */
  multiple?: boolean;
  /** Files that passed the checks, in the order they were dropped or picked. */
  onDrop?: (files: File[]) => void;
  /** Files that failed a check, with the reason. Show an error with `isInvalid`. */
  onReject?: (rejections: FileRejection[]) => void;
  /** Title (Figma `title`): what to do. */
  title?: ReactNode;
  /** Description (Figma `description`, md only): accepted types, size and count. */
  description?: ReactNode;
  /** Figma `state=error`. */
  isInvalid?: boolean;
  /** Error title, for example “This file can't be added”. */
  errorTitle?: ReactNode;
  /** Error description: name the file and the fix. */
  errorMessage?: ReactNode;
  /** Figma `showButton` (md only). Without it the whole area is the button. */
  showButton?: boolean;
  /** Label of the Browse button. Defaults to “Browse files”, or “Choose another file” after an error. */
  buttonLabel?: string;
  isDisabled?: boolean;
  /** Shows Figma `state=drag-over` without dragging (for designs and screenshots). */
  isDragOver?: boolean;
  /** Form field name for the hidden file input. */
  name?: string;
  className?: string;
}

const surface: Record<DropzoneState, string> = {
  default: 'border border-dashed border-separator-tertiary bg-surface-secondary',
  'drag-over': 'border-2 border-accent bg-accent-soft',
  error: 'border border-dashed border-danger bg-danger-soft',
};
const iconWrap: Record<DropzoneState, string> = {
  default: 'bg-default text-foreground',
  'drag-over': 'bg-accent text-accent-foreground',
  error: 'bg-danger text-danger-foreground',
};
const titleColor: Record<DropzoneState, string> = {
  default: 'text-foreground',
  'drag-over': 'text-accent-soft-foreground',
  error: 'text-danger-soft-foreground',
};

function hasFiles(e: React.DragEvent) {
  return [...e.dataTransfer.types].includes('Files');
}

/**
 * An area for adding files by dragging them in, browsing or pasting (Figma Dropzone). It states the rules before
 * people try and explains what went wrong when a file is refused.
 */
export function Dropzone({
  size = 'md',
  accept,
  maxSize,
  maxFiles,
  currentCount = 0,
  multiple = true,
  onDrop,
  onReject,
  title,
  description = size === 'md' ? 'JPG, PNG or MP4, up to 100 MB each. Up to 10 files.' : undefined,
  isInvalid = false,
  errorTitle,
  errorMessage,
  showButton = true,
  buttonLabel,
  isDisabled = false,
  isDragOver = false,
  name,
  className,
}: DropzoneProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const state: DropzoneState = dragOver || isDragOver ? 'drag-over' : isInvalid ? 'error' : 'default';
  const md = size === 'md';
  const withButton = md && showButton;

  const handle = (list: FileList | File[] | null) => {
    const files = [...(list ?? [])];
    if (!files.length) return;
    const { accepted, rejected } = validateFiles(multiple ? files : files.slice(0, 1), {
      accept,
      maxSize,
      maxFiles,
      currentCount,
    });
    if (accepted.length) onDrop?.(accepted);
    if (rejected.length) onReject?.(rejected);
  };
  const browse = () => {
    if (!isDisabled) inputRef.current?.click();
  };

  const defaultTitle = md
    ? {
        default: 'Drag photos and videos here',
        'drag-over': 'Drop to upload',
        error: "This file can't be added",
      }
    : { default: 'Add photos or videos', 'drag-over': 'Drop to add', error: 'File type not supported' };
  const shownTitle =
    state === 'error'
      ? (errorTitle ?? defaultTitle.error)
      : state === 'drag-over'
        ? defaultTitle['drag-over']
        : (title ?? defaultTitle.default);
  const shownDescription =
    state === 'error'
      ? errorMessage
      : state === 'drag-over'
        ? 'Files are added in the order you drop them.'
        : description;

  const content = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          'flex shrink-0 items-center justify-center rounded-full',
          md ? 'size-10' : 'size-6',
          iconWrap[state],
        )}
      >
        {state === 'error' ? <InfoIcon size={md ? 16 : 14} /> : <ArrowUpFromLineIcon size={md ? 16 : 14} />}
      </span>
      <span
        role={state === 'error' ? 'alert' : undefined}
        className={cn('flex flex-col gap-1', md ? 'items-center text-center' : 'items-start')}
      >
        <span id={`${id}-title`} className={cn('text-sm font-medium', titleColor[state])}>
          {shownTitle}
        </span>
        {md && shownDescription ? (
          <span
            id={`${id}-desc`}
            className={cn('text-xs', state === 'error' ? 'text-danger-soft-foreground' : 'text-muted')}
          >
            {shownDescription}
          </span>
        ) : null}
      </span>
    </>
  );

  const shared = {
    'data-slot': 'dropzone',
    'data-size': size,
    'data-state': state,
    onDragEnter: (e: React.DragEvent) => {
      if (isDisabled || !hasFiles(e)) return;
      e.preventDefault();
      setDragOver(true);
    },
    onDragOver: (e: React.DragEvent) => {
      if (isDisabled || !hasFiles(e)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    },
    onDragLeave: (e: React.DragEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragOver(false);
    },
    onDrop: (e: React.DragEvent) => {
      if (isDisabled) return;
      e.preventDefault();
      setDragOver(false);
      handle(e.dataTransfer.files);
    },
    onPaste: (e: React.ClipboardEvent) => {
      if (isDisabled || !e.clipboardData.files.length) return;
      e.preventDefault();
      handle(e.clipboardData.files);
    },
    className: cn(
      'flex w-full transition-colors duration-200 motion-reduce:transition-none',
      md
        ? 'flex-col items-center justify-center gap-3 rounded-2xl px-6 py-8'
        : 'items-center justify-center gap-2 rounded-xl px-4 py-3',
      surface[state],
      isDisabled ? 'status-disabled' : 'cursor-pointer',
      className,
    ),
  };

  const input = (
    <input
      ref={inputRef}
      type="file"
      name={name}
      accept={accept?.join(',')}
      multiple={multiple}
      disabled={isDisabled}
      tabIndex={-1}
      aria-hidden="true"
      className="sr-only"
      onChange={(e) => {
        handle(e.currentTarget.files);
        e.currentTarget.value = '';
      }}
    />
  );

  if (withButton) {
    return (
      // Pointer convenience only: the Browse button is the keyboard and screen-reader target.
      <div
        {...shared}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('button')) return;
          browse();
        }}
      >
        {content}
        {state !== 'drag-over' ? (
          <Button
            variant="secondary"
            size="sm"
            isDisabled={isDisabled}
            aria-describedby={`${id}-title ${md && shownDescription ? `${id}-desc` : ''}`.trim()}
            onClick={browse}
          >
            {buttonLabel ?? (state === 'error' ? 'Choose another file' : 'Browse files')}
          </Button>
        ) : null}
        {input}
      </div>
    );
  }

  return (
    <div {...shared} className={cn(shared.className, 'relative')}>
      <button
        type="button"
        disabled={isDisabled}
        aria-labelledby={`${id}-title`}
        aria-describedby={md && shownDescription ? `${id}-desc` : undefined}
        onClick={browse}
        className={cn(
          'absolute inset-0 rounded-[inherit] outline-none focus-visible:focus-ring',
          isDisabled && 'cursor-not-allowed',
        )}
      />
      {content}
      {input}
    </div>
  );
}
