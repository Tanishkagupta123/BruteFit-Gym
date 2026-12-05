import { ArrowUpRight } from 'lucide-react'
import { cn } from '../../utils/cn'

export default function BruteCard({
  children,
  surface = 'concrete',
  withCornerArrow = false,
  onCornerClick,
  className = '',
}) {
  const surfaceClass =
    surface === 'black'
      ? 'bg-[#050505] text-[#FFFFFF] border-4 border-[#292929] shadow-[5px_5px_0_#B6FF00]'
      : surface === 'white'
        ? 'bg-[#FFFFFF] text-[#050505] border-4 border-[#050505] shadow-[5px_5px_0_#050505]'
        : 'bg-[#E7E7E4] text-[#050505] border-4 border-[#050505] shadow-[5px_5px_0_#050505]'

  return (
    <div className={cn('relative p-5', surfaceClass, className)}>
      {children}
      {withCornerArrow && (
        <button
          type="button"
          onClick={onCornerClick}
          aria-label="Open details"
          className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center border-l-4 border-t-4 border-[#050505] bg-[#B6FF00] text-[#050505] transition-colors hover:bg-[#FFFFFF]"
        >
          <ArrowUpRight className="h-4 w-4 stroke-[2.75]" />
        </button>
      )}
    </div>
  )
}
