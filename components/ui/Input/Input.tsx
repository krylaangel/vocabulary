import React, { useId } from "react";
import Typography from "@/components/ui/Typography/Typography";

interface BaseFieldProps {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  containerClassName?: string;
  className?: string;
  required?: boolean;
  disabled?: boolean;
}

type SingleLineInputProps = BaseFieldProps &
  Omit<React.InputHTMLAttributes<HTMLInputElement>, keyof BaseFieldProps> & {
    multiline?: false;
  };

type MultiLineTextareaProps = BaseFieldProps &
  Omit<
    React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    keyof BaseFieldProps
  > & {
    multiline: true;
  };

export type InputProps = SingleLineInputProps | MultiLineTextareaProps;

export default function Input(props: InputProps) {
  const {
    label,
    error,
    helperText,
    leftIcon,
    rightElement,
    containerClassName = "",
    className = "",
    id,
    required,
    disabled,
  } = props;

  const generatedId = useId();
  const fieldId = id ?? generatedId;

  const sharedFieldClasses = [
    "w-full rounded-xl border bg-surface text-sm text-foreground backdrop-blur-sm",
    "placeholder:text-muted-foreground/70",
    "transition-all duration-150",
    "outline-none focus:outline-none focus-visible:outline-none focus:ring-1",
    error
      ? "border-danger focus:border-danger focus:ring-danger/25"
      : "border-border focus:ring-primary/25",
    disabled ? "cursor-not-allowed bg-surface-muted opacity-60" : "",
    props.multiline ? "min-h-[104px] py-3 px-3.5 resize-none" : "h-11 px-3.5",
    !props.multiline && leftIcon ? "pl-10" : "",
    !props.multiline && rightElement ? "pr-10" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={`flex w-full flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={fieldId}
          className="text-sm font-medium text-foreground select-none"
        >
          {label}
          {required && <span className="ml-1 text-danger">*</span>}
        </label>
      )}

      {props.multiline
        ? (() => {
            const {
              multiline: _multiline,
              label: _label,
              error: _error,
              helperText: _helperText,
              leftIcon: _leftIcon,
              rightElement: _rightElement,
              containerClassName: _containerClassName,
              className: _className,
              id: _id,
              ...textareaProps
            } = props;

            return (
              <textarea
                id={fieldId}
                disabled={disabled}
                required={required}
                aria-invalid={Boolean(error)}
                className={sharedFieldClasses}
                {...textareaProps}
              />
            );
          })()
        : (() => {
            const {
              multiline: _multiline,
              label: _label,
              error: _error,
              helperText: _helperText,
              leftIcon: _leftIcon,
              rightElement: _rightElement,
              containerClassName: _containerClassName,
              className: _className,
              id: _id,
              ...inputProps
            } = props;

            return (
              <div className="relative flex items-center">
                {leftIcon && (
                  <span className="pointer-events-none absolute left-3.5 flex items-center text-muted-foreground">
                    {leftIcon}
                  </span>
                )}

                <input
                  id={fieldId}
                  disabled={disabled}
                  required={required}
                  aria-invalid={Boolean(error)}
                  className={sharedFieldClasses}
                  {...inputProps}
                />

                {rightElement && (
                  <div className="absolute right-3 flex items-center">
                    {rightElement}
                  </div>
                )}
              </div>
            );
          })()}

      {error ? (
        <Typography
          variant="caption"
          color="danger"
          as="p"
          className="font-medium"
        >
          {error}
        </Typography>
      ) : (
        helperText && (
          <Typography variant="caption" color="muted" as="p">
            {helperText}
          </Typography>
        )
      )}
    </div>
  );
}
