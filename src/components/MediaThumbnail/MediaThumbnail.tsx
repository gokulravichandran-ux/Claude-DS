import { useId } from 'react';
import { CloseIcon, InfoIcon, PictureIcon, VideoIcon } from '../../icons';
import { cn } from '../../utils/cn';
import { formatDuration } from '../../utils/files';

/** Figma `type`. */
export type MediaType = 'image' | 'video';
/** Figma `state`. `hover` is shown on pointer hover and keyboard focus. */
export type MediaThumbnailState = 'default' | 'hover' | 'uploading' | 'error';

export interface MediaThumbnailProps {
  /** Figma `type`: video adds the duration pill. */
  type?: MediaType;
  /** Image (or video poster) URL. Until there is one, a placeholder icon shows. */
  src?: string;
  /** File name, used in labels: “Remove spring-hero.jpg”. */
  name: string;
  /** Accessible name of the thumbnail. Defaults to the file name, for example “Photo 1 of 4, spring-hero.jpg”. */
  label?: string;
  /** Alt text of the image, written by people for the post. Empty means decorative. */
  alt?: string;
  /** Video length in seconds, shown as “0:15”. */
  duration?: number;
  /** Upload progress 0–100. While set, Figma `state=uploading`. */
  progress?: number;
  /** Figma `state=error`. Explain why next to the grid too. */
  isInvalid?: boolean;
  /** Short reason, read out with the thumbnail: “MOV isn't supported”. */
  errorMessage?: string;
  /** Shows the remove button (hover, focus and error). Delete or Backspace on the thumbnail also call it. */
  onRemove?: () => void;
  /** Alt+← and Alt+→ on the thumbnail: move it earlier (-1) or later (1) in the post. */
  onMove?: (direction: -1 | 1) => void;
  /** Shows Figma `state=hover` without a pointer (for designs and screenshots). */
  isHovered?: boolean;
  className?: string;
}

/**
 * A square preview of one added photo or video (Figma Media Thumbnail). Shows upload progress and problems,
 * and lets people remove or reorder the file.
 */
export function MediaThumbnail({
  type = 'image',
  src,
  name,
  label,
  alt = '',
  duration,
  progress,
  isInvalid = false,
  errorMessage,
  onRemove,
  onMove,
  isHovered = false,
  className,
}: MediaThumbnailProps) {
  const id = useId();
  const uploading = progress != null && !isInvalid;
  const state: MediaThumbnailState = isInvalid
    ? 'error'
    : uploading
      ? 'uploading'
      : isHovered
        ? 'hover'
        : 'default';
  const pct = Math.round(Math.min(100, Math.max(0, progress ?? 0)));
  return (
    <div
      role="group"
      tabIndex={0}
      aria-label={label ?? name}
      aria-describedby={isInvalid && errorMessage ? `${id}-error` : undefined}
      data-slot="media-thumbnail"
      data-state={state}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if ((e.key === 'Delete' || e.key === 'Backspace') && onRemove) {
          e.preventDefault();
          onRemove();
        } else if (e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && onMove) {
          e.preventDefault();
          onMove(e.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
      className={cn(
        'group/media relative size-28 shrink-0 overflow-hidden rounded-xl outline-none',
        // Figma hover: 2px accent outline inside; error: 2px danger outline.
        'after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:ring-inset',
        state === 'error'
          ? 'after:ring-2 after:ring-danger'
          : state === 'hover'
            ? 'after:ring-2 after:ring-accent'
            : 'hover:after:ring-2 hover:after:ring-accent focus-visible:after:ring-2 focus-visible:after:ring-accent',
        className,
      )}
    >
      <div
        data-slot="media"
        className={cn(
          'flex size-full items-center justify-center bg-surface-tertiary text-muted',
          (uploading || isInvalid) && 'opacity-(--disabled-opacity)',
        )}
      >
        {src ? (
          <img src={src} alt={alt} className="size-full object-cover" />
        ) : uploading || isInvalid ? null : type === 'video' ? (
          <VideoIcon size={24} />
        ) : (
          <PictureIcon size={24} />
        )}
      </div>

      {type === 'video' && duration != null && !uploading ? (
        <span className="absolute start-1.5 bottom-1.5 flex items-center gap-1 rounded-full bg-surface px-2 py-0.5 text-xs font-medium text-foreground">
          <VideoIcon size={12} />
          <span className="sr-only">Video, </span>
          {formatDuration(duration)}
        </span>
      ) : null}

      {uploading ? (
        <>
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center text-xs font-medium text-foreground"
          >
            {pct}%
          </span>
          <div
            role="progressbar"
            aria-label={`Uploading ${name}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            className="absolute inset-x-3 bottom-3 h-1 overflow-hidden rounded-full bg-default"
          >
            <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
          </div>
        </>
      ) : null}

      {isInvalid ? (
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 flex size-8 -translate-1/2 items-center justify-center rounded-full bg-danger text-danger-foreground"
        >
          <InfoIcon />
        </span>
      ) : null}
      {isInvalid && errorMessage ? (
        <span id={`${id}-error`} className="sr-only">
          {errorMessage}
        </span>
      ) : null}

      {onRemove ? (
        <button
          type="button"
          aria-label={uploading ? `Cancel upload of ${name}` : `Remove ${name}`}
          onClick={onRemove}
          className={cn(
            'absolute end-1.5 top-1.5 flex size-6 cursor-pointer items-center justify-center rounded-full bg-surface text-foreground shadow-surface outline-none focus-visible:focus-ring',
            state === 'hover' || state === 'error'
              ? 'opacity-100'
              : 'opacity-0 group-hover/media:opacity-100 group-focus-within/media:opacity-100 focus-visible:opacity-100',
          )}
        >
          <CloseIcon size={12} />
        </button>
      ) : null}
    </div>
  );
}
