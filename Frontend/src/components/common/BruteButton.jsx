import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn'

const VARIANT_CLASSES = {
  lime: 'bg-[#B6FF00] text-[#050505] border-2 border-[#050505] hover:bg-[#050505] hover:text-[#B6FF00] active:translate-x-[2px] active:translate-y-[2px]',
  black: 'bg-[#050505] text-[#FFFFFF] border-2 border-[#050505] hover:bg-[#292929] hover:text-[#B6FF00]',
  outlineLight:
    'bg-transparent text-[#FFFFFF] border-2 border-[#FFFFFF] hover:bg-[#B6FF00] hover:text-[#050505] hover:border-[#B6FF00]',
  outlineDark:
    'bg-[#FFFFFF] text-[#050505] border-2 border-[#050505] hover:bg-[#B6FF00]',
  concrete:
    'bg-[#D6D6D2] text-[#050505] border-2 border-[#050505] hover:bg-[#B6FF00]',
}

const SIZE_CLASSES = {
  sm: 'px-3.5 py-2 text-xs',
  md: 'px-5 py-3 text-sm',
  lg: 'px-7 py-3.5 text-base',
}

export default function BruteButton({
  children,
  variant = 'lime',
  size = 'md',
  angled = false,
  to,
  type = 'button',
  className = '',
  ...props
}) {
  const baseClass = cn(
    'brute-btn inline-flex items-center justify-center gap-2 font-condensed font-bold uppercase tracking-wider cursor-pointer select-none disabled:opacity-40 disabled:cursor-not-allowed',
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.lime,
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    angled && 'brute-angle border-0 shadow-none pr-7',
    className,
  )

  if (to) {
    return (
      <Link to={to} className={baseClass} {...props}>
        {children}
      </Link>
    )
  }

  return (
    <button type={type} className={baseClass} {...props}>
      {children}
    </button>
  )
}
