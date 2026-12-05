import { cn } from '../../utils/cn'

export default function BruteSelect({
  id,
  label,
  options = [],
  className = '',
  ...props
}) {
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
      <select
        id={id}
        className="w-full border-[3px] border-[#050505] bg-[#FFFFFF] px-3.5 py-2.5 text-sm font-semibold text-[#050505] focus:outline-none focus:shadow-[4px_4px_0_#B6FF00]"
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value ?? opt} value={opt.value ?? opt}>
            {opt.label ?? opt}
          </option>
        ))}
      </select>
    </div>
  )
}
