import { useId, type ReactNode } from 'react';
import { FieldFrame } from '../Field/Field';
import { Input, Textarea, type InputProps, type TextareaProps } from '../Input/Input';

interface FieldProps {
  /** Figma `label`. Every field needs one (use `aria-label` only when a visible label is impossible). */
  label?: ReactNode;
  /** Figma `description` (shown when `showDescription`; hidden while invalid). */
  description?: ReactNode;
  /** Figma `errorMessage`, shown when `isInvalid`. */
  errorMessage?: ReactNode;
  /** Figma `isRequired`: asterisk on the label and `aria-required`. */
  isRequired?: boolean;
  /** Class for the outer wrapper. */
  wrapperClassName?: string;
}

export type TextFieldProps = FieldProps &
  (({ multiline?: false } & InputProps) | ({ multiline: true } & TextareaProps));

/** A labelled text input with description and error (Figma "Text Field"). `multiline` renders a Textarea. */
export function TextField(props: TextFieldProps) {
  const { label, description, errorMessage, isRequired, wrapperClassName, id: idProp, ...control } = props;
  const auto = useId();
  const id = idProp ?? `field-${auto}`;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const invalid = Boolean(control.isInvalid);
  const describedBy = invalid && errorMessage ? errorId : description ? descriptionId : undefined;
  const aria = {
    id,
    'aria-describedby': describedBy,
    'aria-errormessage': invalid && errorMessage ? errorId : undefined,
    'aria-required': isRequired || undefined,
    required: isRequired,
  };
  return (
    <FieldFrame
      label={label}
      labelFor={id}
      isRequired={isRequired}
      isInvalid={invalid}
      isDisabled={control.isDisabled}
      description={description}
      descriptionId={descriptionId}
      errorMessage={errorMessage}
      errorId={errorId}
      className={wrapperClassName}
    >
      {control.multiline ? (
        <Textarea {...omitMultiline(control)} {...aria} />
      ) : (
        <Input {...omitMultiline(control)} {...aria} />
      )}
    </FieldFrame>
  );
}

function omitMultiline<T extends { multiline?: boolean }>(p: T): Omit<T, 'multiline'> {
  const { multiline: _ignored, ...rest } = p;
  void _ignored;
  return rest;
}
