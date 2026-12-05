import { cn } from '../../utils/cn'

const STATUS_STYLES = {
  active: 'bg-[#B6FF00] text-[#050505] border-[#050505]',
  approved: 'bg-[#B6FF00] text-[#050505] border-[#050505]',
  paid: 'bg-[#B6FF00] text-[#050505] border-[#050505]',
  present: 'bg-[#B6FF00] text-[#050505] border-[#050505]',
  pending: 'bg-[#E7E7E4] text-[#050505] border-[#050505]',
  trial: 'bg-[#FFFFFF] text-[#050505] border-[#050505]',
  expired: 'bg-[#050505] text-[#FFFFFF] border-[#050505]',
  failed: 'bg-[#050505] text-[#B6FF00] border-[#050505]',
  rejected: 'bg-[#292929] text-[#FFFFFF] border-[#050505]',
}

export default function StatusBadge({ status = 'active', className = '' }) {
  const key = String(status).toLowerCase()
  const style = STATUS_STYLES[key] || 'bg-[#D6D6D2] text-[#050505] border-[#050505]'

  return (
    <span
      className={cn(
        'inline-flex items-center border-2 px-2.5 py-0.5 font-condensed text-xs font-bold uppercase tracking-wider',
        style,
        className,
      )}
    >
      {status}
    </span>
  )
}
