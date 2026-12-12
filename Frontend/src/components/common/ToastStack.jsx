import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Info, X } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import { useToast } from '../../hooks/useToast'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'

// Only use the Popover attribute where the API exists; unsupported
// environments (e.g. jsdom) would otherwise hide the stack entirely.
const POPOVER_SUPPORTED =
  typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype

export default function ToastStack() {
  const { toasts, dismissToast } = useToast()
  const stackRef = useRef(null)
  const popoverOpenRef = useRef(false)

  // Toasts must render above native <dialog> modals. A plain fixed element
  // (even z-50) sits under the dialog top layer, so put the stack in the
  // top layer itself via the Popover API when the browser supports it.
  useLayoutEffect(() => {
    const el = stackRef.current
    if (!el || typeof el.showPopover !== 'function') return
    try {
      if (toasts.length > 0 && !popoverOpenRef.current) {
        el.showPopover()
        popoverOpenRef.current = true
      } else if (toasts.length === 0 && popoverOpenRef.current) {
        el.hidePopover()
        popoverOpenRef.current = false
      }
    } catch {
      // Popover already in the desired state — nothing to do.
    }
  }, [toasts])

  return (
    <div
      ref={stackRef}
      popover={POPOVER_SUPPORTED ? 'manual' : undefined}
      aria-live="polite"
      className="toast-stack-popover pointer-events-none flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.25, ease: EASE_INDUSTRIAL }}
            className="pointer-events-auto relative overflow-hidden rounded-md border-2 border-[#050505] border-l-4 border-l-[#10b981] bg-[#FFFFFF] px-4 py-3 text-[#050505] shadow-[0_14px_30px_rgba(0,0,0,0.32)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-1 items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#10b981]/15 text-[#059669]">
                  {toast.variant === 'black' ? (
                    <Info className="h-3.5 w-3.5 stroke-[2.5]" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5 stroke-[2.5]" />
                  )}
                </span>
                <span className="min-w-0 break-words text-xs font-bold leading-snug text-[#050505]">
                  {toast.message}
                </span>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="rounded p-0.5 text-[#6B7280] transition-colors hover:bg-[#F3F4F6] hover:text-[#050505]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <motion.span
              aria-hidden="true"
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 3.4, ease: 'linear' }}
              className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-[#10b981]"
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
