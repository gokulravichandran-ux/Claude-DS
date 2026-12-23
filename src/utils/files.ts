// File checks for Dropzone: type, size and count. Pure functions so they can be unit tested.

export type FileRejectionReason = 'type' | 'size' | 'count';

export interface FileRejection {
  file: File;
  reason: FileRejectionReason;
}

export interface FileRules {
  /** MIME types or extensions: `image/*`, `video/mp4`, `.mov`. Empty or missing accepts any file. */
  accept?: string[];
  /** Largest file in bytes. */
  maxSize?: number;
  /** Most files in total, counting `currentCount` already added. */
  maxFiles?: number;
  /** Files already added (for `maxFiles`). */
  currentCount?: number;
}

/** True when the file matches one of the accepted types. */
export function matchesAccept(file: Pick<File, 'name' | 'type'>, accept?: string[]): boolean {
  if (!accept || accept.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept.some((rule) => {
    const r = rule.trim().toLowerCase();
    if (r.startsWith('.')) return name.endsWith(r);
    if (r.endsWith('/*')) return type.startsWith(r.slice(0, -1));
    return type === r;
  });
}

/** Splits files into accepted and rejected, in order. Type is checked first, then size, then count. */
export function validateFiles(
  files: File[],
  rules: FileRules = {},
): { accepted: File[]; rejected: FileRejection[] } {
  const accepted: File[] = [];
  const rejected: FileRejection[] = [];
  let count = rules.currentCount ?? 0;
  for (const file of files) {
    if (!matchesAccept(file, rules.accept)) rejected.push({ file, reason: 'type' });
    else if (rules.maxSize != null && file.size > rules.maxSize) rejected.push({ file, reason: 'size' });
    else if (rules.maxFiles != null && count >= rules.maxFiles) rejected.push({ file, reason: 'count' });
    else {
      accepted.push(file);
      count++;
    }
  }
  return { accepted, rejected };
}

/** “100 MB”, “1.5 MB”, “800 KB”. */
export function formatBytes(bytes: number): string {
  if (bytes >= 1024 ** 3) return `${+(bytes / 1024 ** 3).toFixed(1)} GB`;
  if (bytes >= 1024 ** 2) return `${+(bytes / 1024 ** 2).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

/** Seconds to “m:ss” (Figma duration pill): 15 → “0:15”, 75 → “1:15”. */
export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
