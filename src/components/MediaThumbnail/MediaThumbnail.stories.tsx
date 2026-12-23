import { expect, fn, userEvent } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { Dropzone } from '../Dropzone/Dropzone';
import { MediaThumbnail } from './MediaThumbnail';

const meta = preview.meta({
  title: 'Components/MediaThumbnail',
  component: MediaThumbnail,
  args: { name: 'spring-hero.jpg', onRemove: fn(), onMove: fn() },
});

/** Figma `type=image, state=default`: placeholder until the image loads. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'spring-hero.jpg' })).toBeInTheDocument();
  },
});

/** All Figma variants: image and video × default, hover, uploading and error. */
export const TypesAndStates = meta.story({
  render: (args) => (
    <div className="grid w-fit grid-cols-4 gap-4">
      {(['image', 'video'] as const).map((type) => (
        <div key={type} className="contents">
          <MediaThumbnail {...args} type={type} name={`${type}-default`} duration={15} />
          <MediaThumbnail {...args} type={type} name={`${type}-hover`} duration={15} isHovered />
          <MediaThumbnail {...args} type={type} name={`${type}-uploading`} duration={15} progress={60} />
          <MediaThumbnail
            {...args}
            type={type}
            name={`${type}-error`}
            duration={15}
            isInvalid
            errorMessage="MOV isn't supported"
          />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('progressbar', { name: 'Uploading image-uploading' })).toHaveAttribute(
      'aria-valuenow',
      '60',
    );
    await expect(canvas.getByRole('group', { name: 'image-error' })).toHaveAccessibleDescription(
      "MOV isn't supported",
    );
    await expect(
      canvas.getByRole('button', { name: 'Cancel upload of video-uploading' }),
    ).toBeInTheDocument();
    await expect(canvas.getAllByText('0:15')).toHaveLength(3);
  },
});

/** Media for one post: two photos, a video uploading, a refused file, then Dropzone size=sm to add more. */
export const InAMediaRow = meta.story({
  render: () => (
    <div className="flex w-[29rem] flex-col gap-2">
      <ul aria-label="Media, 4 of 10" className="flex gap-2">
        <li>
          <MediaThumbnail name="spring-hero.jpg" label="Photo 1 of 4, spring-hero.jpg" onRemove={() => {}} />
        </li>
        <li>
          <MediaThumbnail name="flow-boards.jpg" label="Photo 2 of 4, flow-boards.jpg" onRemove={() => {}} />
        </li>
        <li>
          <MediaThumbnail
            type="video"
            name="teaser.mp4"
            label="Video 3 of 4, teaser.mp4"
            progress={60}
            onRemove={() => {}}
          />
        </li>
        <li>
          <MediaThumbnail
            name="launch.mov"
            label="File 4 of 4, launch.mov"
            isInvalid
            errorMessage="MOV isn't supported. Use JPG, PNG or MP4."
            onRemove={() => {}}
          />
        </li>
      </ul>
      <Dropzone size="sm" />
    </div>
  ),
});

/** Delete or Backspace removes; Alt+← and Alt+→ reorder; Tab reaches the remove button. */
export const Keyboard = meta.story({
  tags: ['!visual'],
  play: async ({ canvas, args }) => {
    await userEvent.tab();
    const thumb = canvas.getByRole('group', { name: 'spring-hero.jpg' });
    await expect(thumb).toHaveFocus();
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
    await expect(args.onMove).toHaveBeenCalledWith(1);
    await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}');
    await expect(args.onMove).toHaveBeenLastCalledWith(-1);
    await userEvent.keyboard('{Delete}');
    await expect(args.onRemove).toHaveBeenCalledTimes(1);
    await userEvent.tab();
    const remove = canvas.getByRole('button', { name: 'Remove spring-hero.jpg' });
    await expect(remove).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onRemove).toHaveBeenCalledTimes(2);
  },
});
