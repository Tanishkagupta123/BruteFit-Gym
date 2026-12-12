import { X } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'

export default function BruteModal({ isOpen, title, subtitle, onClose, children }) {
  const titleId = useId()
  const dialogRef = useRef(null)
  const pressedOutsideRef = useRef(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen && !dialog.open) {
      dialog.showModal()
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  const isOutside = (e, dialog) => {
    const r = dialog.getBoundingClientRect()
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
  }

  // Portal to <body> so the dialog escapes transformed/scroll containers
  // (e.g. the animated dashboard <main>) and always renders in the top layer.
  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onPointerDown={(e) => {
        if (dialogRef.current) pressedOutsideRef.current = isOutside(e, dialogRef.current)
      }}
      onPointerUp={(e) => {
        if (dialogRef.current && pressedOutsideRef.current && isOutside(e, dialogRef.current)) {
          onClose()
        }
        pressedOutsideRef.current = false
      }}
      className="m-auto max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-xl overflow-y-auto border-4 border-[#050505] bg-[#E7E7E4] p-0 text-[#050505] shadow-[8px_8px_0_#B6FF00]"
    >
      <div className="flex items-start justify-between gap-4 border-b-4 border-[#050505] bg-[#050505] px-4 py-3.5 text-[#FFFFFF] sm:px-6 sm:py-4">
        <div>
          {subtitle && (
            <div className="font-condensed text-xs font-bold uppercase tracking-widest text-[#B6FF00]">
              {subtitle}
            </div>
          )}
          <h1 id={titleId} className="font-display text-2xl uppercase tracking-wide text-[#FFFFFF] sm:text-3xl">
            {title}
          </h1>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="border-2 border-[#FFFFFF] bg-[#050505] p-1.5 text-[#FFFFFF] hover:bg-[#B6FF00] hover:text-[#050505] hover:border-[#B6FF00]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="p-4 sm:p-6">{children}</div>
    </dialog>,
    document.body,
  )
}
