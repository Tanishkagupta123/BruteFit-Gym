import { Trash2 } from 'lucide-react'
import BruteButton from './BruteButton'
import BruteModal from './BruteModal'

export default function BruteConfirmModal({
  isOpen,
  title = 'Are you sure?',
  message = '',
  confirmLabel = 'DELETE',
  onClose,
  onConfirm,
}) {
  return (
    <BruteModal isOpen={isOpen} title={title} subtitle="PLEASE CONFIRM" onClose={onClose}>
      <p className="text-sm font-medium leading-relaxed text-[#292929]">{message}</p>
      <p className="mt-3 border-2 border-[#050505] bg-[#FFFFFF] px-3 py-2 font-condensed text-xs font-bold uppercase tracking-widest text-[#050505]">
        This action cannot be undone.
      </p>
      <div className="mt-5 flex flex-wrap justify-end gap-3 border-t-2 border-[#050505] pt-4">
        <BruteButton variant="outlineDark" onClick={onClose}>
          Cancel
        </BruteButton>
        <button
          type="button"
          onClick={onConfirm}
          className="inline-flex items-center justify-center gap-2 border-2 border-[#050505] bg-[#dc2626] px-5 py-3 font-condensed text-sm font-bold uppercase tracking-wider text-white shadow-[4px_4px_0_#050505] transition-transform hover:bg-[#b91c1c] active:translate-x-[2px] active:translate-y-[2px]"
        >
          <Trash2 className="h-4 w-4 shrink-0" />
          {confirmLabel}
        </button>
      </div>
    </BruteModal>
  )
}
