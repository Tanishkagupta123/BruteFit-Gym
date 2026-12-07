import { motion } from 'framer-motion'
import { AlertTriangle, CheckCircle2, Inbox, Loader2, X } from 'lucide-react'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'
import BruteButton from './BruteButton'

export function SuccessReplyCard({
  badge = 'CONFIRMED',
  referenceId,
  title,
  message,
  meta,
  onDismiss,
  className = '',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.28, ease: EASE_INDUSTRIAL }}
      role="status"
      aria-live="polite"
      className={`relative border border-[#D6D6D2] border-l-4 border-l-[#10b981] bg-[#FFFFFF] p-4 text-[#050505] shadow-[0_10px_24px_rgba(5,5,5,0.1)] ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#10b981]/15 text-[#059669]">
            <CheckCircle2 className="h-4 w-4 stroke-[2.5]" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-condensed text-[11px] font-bold uppercase tracking-wider text-[#059669]">
                {badge}
              </span>
              {referenceId && (
                <span className="rounded-sm bg-[#111214] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#FFFFFF]">
                  #{referenceId}
                </span>
              )}
            </div>
            {title && (
              <div className="mt-1 font-display text-xl uppercase leading-tight text-[#050505]">
                {title}
              </div>
            )}
            <p className="mt-1 text-sm font-medium leading-relaxed text-[#292929]">{message}</p>
            {meta && (
              <div className="mt-2 inline-block rounded-sm bg-[#F4F4F2] px-2 py-0.5 text-[11px] font-semibold text-[#525252]">
                {meta}
              </div>
            )}
          </div>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close confirmation"
            className="rounded-sm p-1 text-[#525252] transition-colors hover:bg-[#F4F4F2] hover:text-[#050505]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </motion.div>
  )
}

export function BookingConfirmationTicket({
  badge = 'CONFIRMED',
  referenceId,
  title,
  message,
  details = [],
  className = '',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: EASE_INDUSTRIAL }}
      role="status"
      aria-live="polite"
      className={`overflow-hidden rounded-sm border border-[#D4D4D8] border-l-4 border-l-[#10b981] bg-[#FFFFFF] text-[#050505] shadow-[0_8px_22px_rgba(5,5,5,0.08)] ${className}`}
    >
      {/* Ticket Status Strip (Light — avoids double dark header inside modal) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E4E7] bg-[#FAFAFA] px-4 py-2.5 sm:px-5">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#10b981]/15 text-[#059669]">
            <CheckCircle2 className="h-3.5 w-3.5 stroke-[2.5]" />
          </span>
          <span className="font-condensed text-xs font-bold uppercase tracking-wider text-[#059669]">
            {badge}
          </span>
        </div>
        {referenceId && (
          <span className="rounded-sm bg-[#111214] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#FFFFFF]">
            #{referenceId}
          </span>
        )}
      </div>

      {/* Main Confirmation Message */}
      <div className="px-4 py-4 sm:px-5">
        {title && (
          <h3 className="font-display text-2xl uppercase leading-tight text-[#050505] sm:text-[26px]">
            {title}
          </h3>
        )}
        {message && (
          <p className="mt-1.5 text-sm leading-relaxed text-[#3F3F46]">{message}</p>
        )}
      </div>

      {/* Perforated Details Strip */}
      {details.length > 0 && (
        <div
          className={`grid gap-3 border-t border-dashed border-[#D4D4D8] bg-[#FAFAFA] px-4 py-3 sm:px-5 ${
            details.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
          }`}
        >
          {details.map((item) => (
            <div key={item.label}>
              <div className="font-condensed text-[11px] font-bold uppercase tracking-wider text-[#525252]">
                {item.label}
              </div>
              <div
                className={`mt-0.5 font-display text-lg uppercase leading-snug ${
                  item.highlight ? 'text-[#059669]' : 'text-[#050505]'
                }`}
              >
                {item.value}
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  )
}

export function LoadingState({ message = 'LOADING BRUTE|FIT MODULE...' }) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 border-4 border-[#050505] bg-[#E7E7E4] p-8 text-[#050505]">
      <Loader2 className="h-8 w-8 animate-spin text-[#050505]" />
      <p className="font-condensed text-sm font-bold uppercase tracking-widest">{message}</p>
    </div>
  )
}

export function EmptyState({
  title = 'NO RECORDS FOUND',
  description = 'Try clearing your search filters or add a new entry.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 border-4 border-[#050505] bg-[#E7E7E4] p-8 text-center text-[#050505]">
      <Inbox className="h-9 w-9" />
      <h3 className="font-display text-2xl uppercase">{title}</h3>
      <p className="max-w-md text-sm text-[#292929]">{description}</p>
      {actionLabel && onAction && (
        <BruteButton variant="lime" size="sm" onClick={onAction} className="mt-2">
          {actionLabel}
        </BruteButton>
      )}
    </div>
  )
}

export function ErrorState({
  title = 'SYSTEM FAULT',
  description = 'Unable to render this view cleanly.',
  onRetry,
}) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 border-4 border-[#050505] bg-[#050505] p-8 text-center text-[#FFFFFF]">
      <AlertTriangle className="h-9 w-9 text-[#B6FF00]" />
      <h3 className="font-display text-2xl uppercase text-[#B6FF00]">{title}</h3>
      <p className="max-w-md text-sm text-[#D6D6D2]">{description}</p>
      {onRetry && (
        <BruteButton variant="lime" size="sm" onClick={onRetry} className="mt-2">
          RETRY
        </BruteButton>
      )}
    </div>
  )
}
