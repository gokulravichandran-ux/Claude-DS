import { expect, fn, userEvent, waitFor } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { Dropzone } from './Dropzone';

const file = (name: string, type: string, size = 1000) => new File([new Uint8Array(size)], name, { type });
/** A real DataTransfer holding the files (the browser refuses plain objects). */
const transfer = (files: File[]) => {
  const dt = new DataTransfer();
  files.forEach((f) => dt.items.add(f));
  return dt;
};
/** Native drag events: testing-library copies dataTransfer into an empty object, so dispatch them directly. */
const drag = (el: Element, type: string, dataTransfer: DataTransfer, relatedTarget?: Element) =>
  el.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer, relatedTarget }));
const drop = (el: Element, files: File[]) => {
  const dt = transfer(files);
  drag(el, 'dragenter', dt);
  drag(el, 'dragover', dt);
  drag(el, 'drop', dt);
};

const meta = preview.meta({
  title: 'Components/Dropzone',
  component: Dropzone,
  args: {
    accept: ['image/jpeg', 'image/png', 'video/mp4'],
    maxSize: 100 * 1024 * 1024,
    maxFiles: 10,
    onDrop: fn(),
    onReject: fn(),
  },
  decorators: [(Story) => <div className="w-[30rem]">{Story()}</div>],
});

/** Figma `size=md, state=default`: nothing added yet. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Drag photos and videos here')).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Browse files' })).toHaveAccessibleDescription(
      'Drag photos and videos here JPG, PNG or MP4, up to 100 MB each. Up to 10 files.',
    );
  },
});

/** Figma `state=drag-over`: solid accent border and fill; the button hides. */
export const DragOver = meta.story({ args: { isDragOver: true } });

/** Figma `state=error`: name the file and the fix. The message is announced. */
export const Error = meta.story({
  args: {
    isInvalid: true,
    errorMessage: '“launch.mov” is a MOV. Use JPG, PNG or MP4.',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent("This file can't be added");
    await expect(canvas.getByRole('button', { name: 'Choose another file' })).toBeInTheDocument();
  },
});

/** Figma `size=sm`: one row under a filled media grid; the whole row is the button. */
export const Small = meta.story({
  render: (args) => (
    <div className="flex flex-col gap-3">
      <Dropzone {...args} size="sm" />
      <Dropzone {...args} size="sm" isDragOver />
      <Dropzone {...args} size="sm" isInvalid />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Add photos or videos' })).toBeInTheDocument();
  },
});

/** Figma `showButton=false`: the whole area is the button. */
export const WithoutButton = meta.story({
  args: { showButton: false },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Drag photos and videos here' })).toBeInTheDocument();
  },
});

export const Disabled = meta.story({
  args: { isDisabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Browse files' })).toBeDisabled();
  },
});

/** Dropped files are checked: accepted ones go to onDrop, refused ones to onReject with the reason. */
export const DroppingFiles = meta.story({
  tags: ['!visual'],
  args: { currentCount: 8 },
  play: async ({ canvasElement, args }) => {
    const zone = canvasElement.querySelector('[data-slot=dropzone]')!;
    drag(zone, 'dragenter', transfer([file('x.png', 'image/png')]));
    await waitFor(() => expect(zone).toHaveAttribute('data-state', 'drag-over'));
    drag(zone, 'dragleave', new DataTransfer(), document.body);
    await waitFor(() => expect(zone).toHaveAttribute('data-state', 'default'));
    const ok = file('spring.jpg', 'image/jpeg');
    const mov = file('launch.mov', 'video/quicktime');
    const big = file('huge.png', 'image/png', 101 * 1024 * 1024);
    const ok2 = file('teaser.mp4', 'video/mp4');
    const extra = file('extra.png', 'image/png');
    drop(zone, [ok, mov, big, ok2, extra]);
    await waitFor(() => expect(args.onDrop).toHaveBeenCalledWith([ok, ok2]));
    await expect(args.onReject).toHaveBeenCalledWith([
      { file: mov, reason: 'type' },
      { file: big, reason: 'size' },
      { file: extra, reason: 'count' },
    ]);
    await expect(zone).toHaveAttribute('data-state', 'default');
  },
});

/** Browse (Enter on the button, or a click anywhere in the area) opens the file picker. */
export const BrowseWithKeyboard = meta.story({
  tags: ['!visual'],
  play: async ({ canvas, canvasElement }) => {
    const input = canvasElement.querySelector<HTMLInputElement>('input[type=file]')!;
    await expect(input).toHaveAttribute('accept', 'image/jpeg,image/png,video/mp4');
    const opened = fn();
    input.addEventListener('click', (e) => {
      e.preventDefault();
      opened();
    });
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Browse files' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(opened).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByText('Drag photos and videos here'));
    await expect(opened).toHaveBeenCalledTimes(2);
  },
});

/** Pasting images (Ctrl/Cmd+V) while the dropzone has focus adds them too. */
export const PastingFiles = meta.story({
  tags: ['!visual'],
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole('button', { name: 'Browse files' });
    const img = file('clipboard.png', 'image/png');
    const e = new ClipboardEvent('paste', {
      bubbles: true,
      cancelable: true,
      clipboardData: transfer([img]),
    });
    button.dispatchEvent(e);
    await waitFor(() => expect(args.onDrop).toHaveBeenCalledWith([img]));
  },
});
