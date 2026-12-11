import type { IconProps } from './createIcon';
import { icons, type IconName } from './icons.generated';

/** Renders an icon by its Figma name, e.g. <Icon name="house" />. Mirrors Figma instance swaps. */
export function Icon({ name, ...rest }: IconProps & { name: IconName }) {
  const Component = icons[name];
  return <Component {...rest} />;
}
