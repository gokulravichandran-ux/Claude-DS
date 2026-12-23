import type { ReactNode } from 'react';
import {
  ArrowsRotateRightIcon,
  BookmarkIcon,
  CommentIcon,
  EllipsisIcon,
  GlobeIcon,
  HeartIcon,
  InfoIcon,
  PaperPlaneIcon,
  PictureIcon,
  ThumbsUpIcon,
} from '../../icons';
import type { IconName } from '../../icons/icons.generated';
import { cn } from '../../utils/cn';
import { Avatar } from '../Avatar/Avatar';
import { Chip } from '../Chip/Chip';

/** Figma `platform`. */
export type PostPlatform = 'instagram' | 'linkedin' | 'x';

export interface PostAccount {
  /** Display name: “Acme Flow”. */
  name: string;
  /** Handle without spaces: “@acmeflow”. Instagram shows it without the @. */
  handle: string;
  initials?: string;
  avatarSrc?: string;
}

export interface PostMedia {
  /** Image URL. Until there is one, a placeholder shows. */
  src?: string;
  /** Alt text people wrote for the post. */
  alt?: string;
}

export interface PostPreviewProps {
  /** Figma `platform`. */
  platform: PostPlatform;
  account: PostAccount;
  caption: string;
  /** Images of the post. Instagram shows carousel dots for more than one. */
  media?: PostMedia[];
  /** Figma `showMedia`. */
  showMedia?: boolean;
  /** Text under the name: Instagram “Sponsored”, LinkedIn “1,204 followers · Now”. X shows the handle and “now”. */
  meta?: ReactNode;
  /** Character limit. Defaults: X 280, Instagram 2,200, LinkedIn 3,000. X shows a warning when over. */
  limit?: number;
  className?: string;
}

const platformName: Record<PostPlatform, string> = { instagram: 'Instagram', linkedin: 'LinkedIn', x: 'X' };
const platformLogo: Record<PostPlatform, IconName> = {
  instagram: 'logo-instagram',
  linkedin: 'logo-linkedin',
  x: 'logo-x',
};
const defaultLimit: Record<PostPlatform, number> = { instagram: 2200, linkedin: 3000, x: 280 };

/** Cuts a caption at the last whole word before `max` characters, the way feeds add “… more”. */
export function truncateCaption(text: string, max: number): { text: string; truncated: boolean } {
  if (text.length <= max) return { text, truncated: false };
  const cut = text.slice(0, max);
  const space = cut.lastIndexOf(' ');
  return { text: (space > 0 ? cut.slice(0, space) : cut).replace(/[,.:;]$/, ''), truncated: true };
}

function Media({ item, className }: { item?: PostMedia; className?: string }) {
  return (
    <div
      className={cn(
        'flex items-center justify-center overflow-hidden bg-surface-tertiary text-muted',
        className,
      )}
    >
      {item?.src ? (
        <img src={item.src} alt={item.alt ?? ''} className="size-full object-cover" />
      ) : (
        <PictureIcon size={32} />
      )}
    </div>
  );
}

/**
 * How a post will look on one network (Figma Post Preview): order of caption and media, crop, truncation and limits.
 * Drawn with system tokens, not copied from the network, so it is approximate; say so near it.
 */
export function PostPreview({
  platform,
  account,
  caption,
  media = [],
  showMedia = true,
  meta,
  limit = defaultLimit[platform],
  className,
}: PostPreviewProps) {
  const first = media[0];
  const over = caption.length - limit;
  const avatar = (
    <Avatar
      name={account.name}
      initials={account.initials}
      src={account.avatarSrc}
      variant="soft"
      color="accent"
      badge={platformLogo[platform]}
      badgeLabel={platformName[platform]}
    />
  );
  const more = (
    <span aria-hidden="true" className="text-muted">
      … more
    </span>
  );

  return (
    <figure
      aria-label={`${platformName[platform]} preview`}
      data-slot="post-preview"
      data-platform={platform}
      className={cn('flex w-90 flex-col overflow-hidden rounded-3xl bg-surface shadow-surface', className)}
    >
      {platform === 'instagram' ? (
        <>
          <Header avatar={avatar} name={account.handle.replace(/^@/, '')} meta={meta ?? 'Sponsored'} />
          {showMedia ? <Media item={first} className="aspect-square w-full" /> : null}
          <div aria-hidden="true" className="flex items-center gap-4 px-4 py-3 text-foreground">
            <HeartIcon size={20} />
            <CommentIcon size={20} />
            <PaperPlaneIcon size={20} />
            {showMedia && media.length > 1 ? (
              <span className="flex gap-1">
                {media.map((_, i) => (
                  <span
                    key={i}
                    className={cn('size-1.5 rounded-full', i === 0 ? 'bg-accent' : 'bg-default-hover')}
                  />
                ))}
              </span>
            ) : null}
            <span className="flex-1" />
            <BookmarkIcon size={20} />
          </div>
          <figcaption className="flex flex-col gap-1 px-4 pb-4">
            <p className="text-sm text-foreground">
              <span className="font-semibold">{account.handle.replace(/^@/, '')}</span>{' '}
              <Caption text={caption} max={100} more={more} />
            </p>
            <span className="text-xs text-muted">Be the first to like this</span>
          </figcaption>
        </>
      ) : null}

      {platform === 'linkedin' ? (
        <>
          <Header
            avatar={avatar}
            name={account.name}
            meta={
              <span className="flex items-center gap-1">
                {meta ?? '1,204 followers · Now ·'}
                <GlobeIcon size={12} />
              </span>
            }
          />
          <figcaption className="px-4 pt-1 pb-3 text-sm text-foreground">
            <Caption text={caption} max={175} more={more} />
          </figcaption>
          {showMedia ? <Media item={first} className="aspect-[1.91] w-full" /> : null}
          <div aria-hidden="true" className="mx-4 h-px bg-separator" />
          <div aria-hidden="true" className="flex items-center justify-between px-2 py-1 text-muted">
            {(
              [
                [ThumbsUpIcon, 'Like'],
                [CommentIcon, 'Comment'],
                [ArrowsRotateRightIcon, 'Repost'],
                [PaperPlaneIcon, 'Send'],
              ] as const
            ).map(([Icon, label]) => (
              <span key={label} className="flex items-center gap-1 px-3 py-2 text-xs font-medium">
                <Icon />
                {label}
              </span>
            ))}
          </div>
        </>
      ) : null}

      {platform === 'x' ? (
        <div className="flex flex-col gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            {avatar}
            <span className="flex min-w-0 flex-1 items-center gap-1 text-sm">
              <span className="font-semibold text-foreground">{account.name}</span>
              <span className="truncate text-muted">{meta ?? `${account.handle} · now`}</span>
            </span>
            <EllipsisIcon aria-hidden="true" className="text-foreground" />
          </div>
          <figcaption className="text-sm whitespace-pre-line text-foreground">{caption}</figcaption>
          {showMedia ? <Media item={first} className="aspect-video w-full rounded-xl" /> : null}
          <div aria-hidden="true" className="flex items-center justify-between text-muted">
            <CommentIcon />
            <ArrowsRotateRightIcon />
            <HeartIcon />
            <BookmarkIcon />
            <PaperPlaneIcon />
          </div>
          {over > 0 ? (
            <div role="status" className="flex items-center gap-2 border-t border-separator pt-3">
              <InfoIcon aria-hidden="true" className="shrink-0 text-danger" />
              <span className="flex-1 text-xs text-danger-soft-foreground">
                {over} characters over X’s {limit} limit. Shorten it or customise the X version.
              </span>
              <Chip color="danger" variant="soft" size="sm">
                {caption.length} / {limit}
              </Chip>
            </div>
          ) : null}
        </div>
      ) : null}
    </figure>
  );
}

function Header({ avatar, name, meta }: { avatar: ReactNode; name: ReactNode; meta: ReactNode }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      {avatar}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-semibold text-foreground">{name}</span>
        <span className="text-xs text-muted">{meta}</span>
      </span>
      <EllipsisIcon aria-hidden="true" className="text-foreground" />
    </div>
  );
}

/** Truncated caption: visible text is cut with “… more”; the full caption stays available to screen readers. */
function Caption({ text, max, more }: { text: string; max: number; more: ReactNode }) {
  const cut = truncateCaption(text, max);
  if (!cut.truncated) return <>{text}</>;
  return (
    <>
      <span aria-hidden="true">
        {cut.text}
        {more}
      </span>
      <span className="sr-only">{text}</span>
    </>
  );
}
