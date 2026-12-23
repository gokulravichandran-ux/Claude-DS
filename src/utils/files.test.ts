import { describe, expect, it } from 'vitest';
import { formatBytes, formatDuration, matchesAccept, validateFiles } from './files';

const file = (name: string, type: string, size = 1000) => new File([new Uint8Array(size)], name, { type });

describe('matchesAccept', () => {
  it('matches wildcards, exact types and extensions', () => {
    expect(matchesAccept(file('a.jpg', 'image/jpeg'), ['image/*'])).toBe(true);
    expect(matchesAccept(file('a.mp4', 'video/mp4'), ['image/*'])).toBe(false);
    expect(matchesAccept(file('a.mp4', 'video/mp4'), ['video/mp4'])).toBe(true);
    expect(matchesAccept(file('Clip.MOV', ''), ['.mov'])).toBe(true);
    expect(matchesAccept(file('a.txt', 'text/plain'), undefined)).toBe(true);
  });
});

describe('validateFiles', () => {
  const rules = { accept: ['image/jpeg', 'image/png', 'video/mp4'], maxSize: 5000, maxFiles: 3 };

  it('rejects by type, then size, then count, keeping order', () => {
    const files = [
      file('a.jpg', 'image/jpeg'),
      file('launch.mov', 'video/quicktime'),
      file('big.png', 'image/png', 6000),
      file('b.png', 'image/png'),
      file('c.mp4', 'video/mp4'),
    ];
    const { accepted, rejected } = validateFiles(files, { ...rules, currentCount: 1 });
    expect(accepted.map((f) => f.name)).toEqual(['a.jpg', 'b.png']);
    expect(rejected.map((r) => `${r.file.name}:${r.reason}`)).toEqual([
      'launch.mov:type',
      'big.png:size',
      'c.mp4:count',
    ]);
  });

  it('accepts everything without rules', () => {
    expect(validateFiles([file('x', '')]).accepted).toHaveLength(1);
  });
});

describe('formatting', () => {
  it('formats bytes and durations', () => {
    expect(formatBytes(100 * 1024 * 1024)).toBe('100 MB');
    expect(formatBytes(1.5 * 1024 * 1024)).toBe('1.5 MB');
    expect(formatBytes(800 * 1024)).toBe('800 KB');
    expect(formatDuration(15)).toBe('0:15');
    expect(formatDuration(75)).toBe('1:15');
  });
});
