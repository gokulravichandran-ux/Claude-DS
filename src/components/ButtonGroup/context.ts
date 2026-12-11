import { createContext } from 'react';
import type { ButtonSize, ButtonVariant } from '../Button/Button';

export const ButtonGroupContext = createContext<{ variant?: ButtonVariant; size?: ButtonSize } | null>(null);
