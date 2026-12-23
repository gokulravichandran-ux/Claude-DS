---
'@gokulravichandran-ux/claude-ds': minor
---

New components from Figma:

- `Dropzone`: add files by dragging, browsing or pasting. Sizes `md` and `sm`; default, drag-over and error states; `accept`, `maxSize`, `maxFiles` checks with `onDrop` and `onReject`.
- `MediaThumbnail`: one added photo or video. Image and video (duration pill); default, hover, uploading (progress bar) and error states; remove with a button or Delete, reorder with Alt+arrows.

New helpers in `utils/files`: `validateFiles`, `matchesAccept`, `formatBytes`, `formatDuration`.
