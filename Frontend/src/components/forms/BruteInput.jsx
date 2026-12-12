import { AlertCircle, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { cn } from '../../utils/cn'

export function FieldError({ message, className = '' }) {
  if (!message) return null
  return (
    <p
      role="alert"
      className={cn(
        'mt-1.5 inline-flex items-center gap-1.5 rounded-sm bg-[#dc2626]/10 px-2 py-1 text-xs font-semibold leading-tight text-[#b91c1c]',
        className,
      )}
    >
      <AlertCircle className="h-3.5 w-3.5 shrink-0 stroke-[2.25]" />
      <span>{message}</span>
    </p>
  )
}

export default function BruteInput({
  id,
  label,
  hint,
  error,
  errorText,
  prefix,
  type = 'text',
  className = '',
  inputClassName = '',
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === 'password'
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type
  const hintId = hint ? `${id}-hint` : undefined
  const activeError = error || ''

  return (
    <div className={cn('space-y-1', className)}>
      {label && (
        <label
          htmlFor={id}
          className="block font-condensed text-sm font-bold uppercase tracking-wider text-[#050505]"
        >
          {label}
        </label>
      )}
      {hint && (
        <span id={hintId} className="block text-xs text-[#292929]">
          {hint}
        </span>
      )}
      <div className="relative flex items-stretch">
        {prefix && (
          <span className="inline-flex shrink-0 select-none items-center border-2 border-r-0 border-[#050505] bg-[#E7E7E4] px-3 font-condensed text-sm font-bold text-[#050505]">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type={resolvedType}
          aria-describedby={hintId}
          aria-invalid={activeError ? 'true' : undefined}
          className={cn(
            'brute-field w-full border-2 bg-[#FFFFFF] px-3.5 py-2.5 text-sm font-medium text-[#050505] placeholder:text-[#292929]/55 transition-colors focus:outline-none focus:ring-2 focus:ring-[#B6FF00]',
            activeError ? 'border-[#dc2626] ring-1 ring-[#dc2626]/25' : 'border-[#050505]',
            isPassword && 'pr-10',
            inputClassName,
          )}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#050505] hover:bg-[#B6FF00]"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {activeError ? (
        <FieldError message={activeError} />
      ) : (
        errorText && (
          <p className="brute-field-error mt-1.5 items-center gap-1.5 rounded-sm bg-[#dc2626]/10 px-2 py-1 text-xs font-semibold leading-tight text-[#b91c1c]">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 stroke-[2.25]" />
            <span>{errorText}</span>
          </p>
        )
      )}
    </div>
  )
}
