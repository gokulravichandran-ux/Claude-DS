import { describe, expect, it } from 'vitest';
import { truncateCaption } from './PostPreview';

describe('truncateCaption', () => {
  it('keeps short captions whole', () => {
    expect(truncateCaption('Spring is here', 100)).toEqual({ text: 'Spring is here', truncated: false });
  });

  it('cuts at the last whole word and drops trailing punctuation', () => {
    expect(truncateCaption('Spring is almost here, and so is our biggest update yet.', 24)).toEqual({
      text: 'Spring is almost here',
      truncated: true,
    });
  });

  it('cuts a single long word at the limit', () => {
    expect(truncateCaption('Supercalifragilistic', 5)).toEqual({ text: 'Super', truncated: true });
  });
});
