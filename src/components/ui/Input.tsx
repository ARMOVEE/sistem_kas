import React, { useId } from "react";
import { AlertCircle } from "lucide-react";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hintText?: string;
  errorText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      hintText,
      errorText,
      leftIcon,
      rightIcon,
      id,
      disabled,
      className = "",
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const errorId = `${inputId}-error`;
    const hintId = `${inputId}-hint`;

    const hasError = Boolean(errorText);

    return (
      <div className="flex w-full flex-col gap-1.5 text-left">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-neutral-900 select-none"
          >
            {label}
          </label>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <div className="pointer-events-none absolute left-3.5 flex items-center text-neutral-400">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            aria-invalid={hasError ? "true" : "false"}
            aria-describedby={
              hasError ? errorId : hintText ? hintId : undefined
            }
            className={`w-full rounded-md border bg-neutral-0 text-base md:text-sm text-neutral-900 placeholder:text-neutral-400 transition-colors duration-150 h-12 md:h-11 [&::-ms-reveal]:hidden [&::-ms-clear]:hidden ${
              leftIcon ? "pl-10" : "pl-3.5"
            } ${rightIcon ? "pr-10" : "pr-3.5"} ${
              hasError
                ? "border-danger-700 focus:border-danger-700 focus:ring-3 focus:ring-danger-50"
                : "border-neutral-450 focus:border-brand-600 focus:ring-3 focus:ring-brand-100"
            } focus:outline-none disabled:bg-neutral-100 disabled:text-neutral-400 disabled:border-neutral-200 disabled:cursor-not-allowed ${className}`.trim()}
            {...props}
          />

          {rightIcon && (
            <div className="absolute right-3.5 flex items-center text-neutral-400">
              {rightIcon}
            </div>
          )}
        </div>

        {hasError ? (
          <p
            id={errorId}
            role="alert"
            className="flex items-center gap-1.5 text-xs md:text-sm font-medium text-danger-700 mt-0.5"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorText}</span>
          </p>
        ) : hintText ? (
          <p id={hintId} className="text-xs md:text-sm text-neutral-500 mt-0.5">
            {hintText}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;

