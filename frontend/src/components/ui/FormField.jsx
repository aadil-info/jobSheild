import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

export default function FormField({
  id,
  label,
  type = 'text',
  autoComplete,
  placeholder,
  error,
  hint,
  registration,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword && showPassword ? 'text' : type;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-[#000000]">
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          type={inputType}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={`w-full rounded-md border bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#000000] placeholder:text-neutral-400 transition-colors focus:border-[#000000] focus:outline-none ${
            isPassword ? 'pr-10' : ''
          } ${error ? 'border-[#000000]' : 'border-[#E5E5E5]'}`}
          {...registration}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-neutral-500 transition-colors hover:text-[#000000]"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>

      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-[#000000]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-neutral-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
