import { ArrowRight, Check, Clock, Copy, Phone } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { BRUTEFIT_LOCATION_CONFIG } from '../../data/gymLocationConfig'
import { useAppContext } from '../../hooks/useAppContext'
import { formatIndianPhone, sanitizeTenDigitPhone, validateLeadFields } from '../../utils/formValidation'
import BruteButton from '../common/BruteButton'
import BruteModal from '../common/BruteModal'
import { SuccessReplyCard } from '../common/StateViews'
import { FieldError } from '../forms/BruteInput'

export default function CallNowModal() {
  const nameId = useId()
  const phoneId = useId()
  const { callModalOpen, closeCallModal, submitJoinEnquiry, pushToast } = useAppContext()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [errors, setErrors] = useState({})
  const [callbackDone, setCallbackDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    }
  }, [])

  const handleClose = () => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    setCopied(false)
    setCallbackDone(false)
    setErrors({})
    closeCallModal()
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(BRUTEFIT_LOCATION_CONFIG.contactNumber)
    } catch {
      // Inline feedback still confirms interaction cleanly even if clipboard permission is blocked
    }
    setCopied(true)
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    copyTimerRef.current = setTimeout(() => setCopied(false), 2400)
  }

  const handleCallbackSubmit = async (e) => {
    e.preventDefault()
    const nextErrors = validateLeadFields(
      { name, phone, email: '' },
      { requireEmail: false, requirePhone: true },
    )
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    setSubmitting(true)
    try {
      await submitJoinEnquiry({
        name,
        phone: formatIndianPhone(phone),
        interest: 'Instant Phone Callback Request',
        source: 'Call Now Popup',
      })
      setCallbackDone(true)
      setName('')
      setPhone('')
      setErrors({})
    } catch (error) {
      pushToast(error.message || 'CALLBACK REQUEST FAILED — PLEASE RETRY', 'dark')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <BruteModal
      isOpen={callModalOpen}
      onClose={handleClose}
      title="CALL BRUTE|FIT DESK"
      subtitle="INSTANT HELPLINE • 10-MIN CALLBACK"
    >
      <div className="space-y-4">
        {/* Direct Phone Card */}
        <div className="border-2 border-[#050505] bg-[#050505] p-5 text-[#FFFFFF]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-[#B6FF00]">
              {BRUTEFIT_LOCATION_CONFIG.clubName}
            </span>

            {copied ? (
              <span
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-1.5 bg-[#B6FF00] px-2.5 py-0.5 font-condensed text-[11px] font-bold uppercase tracking-wider text-[#050505]"
              >
                <Check className="h-3.5 w-3.5 stroke-[3]" />
                <span>NUMBER COPIED</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 border border-[#292929] bg-[#141414] px-2.5 py-0.5 font-condensed text-[11px] font-bold uppercase tracking-wider text-[#D6D6D2]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B6FF00]" aria-hidden="true" />
                <span>DESK OPEN</span>
              </span>
            )}
          </div>

          <div className="mt-3 flex flex-col gap-1">
            <div className="font-display text-3xl uppercase tracking-wide text-[#FFFFFF] sm:text-4xl">
              {BRUTEFIT_LOCATION_CONFIG.contactNumber}
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs text-[#D6D6D2]">
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#B6FF00]" />
              <span>{BRUTEFIT_LOCATION_CONFIG.openingHours}</span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-[#292929] pt-4 sm:grid-cols-2">
            <a
              href={`tel:${BRUTEFIT_LOCATION_CONFIG.contactNumber.replaceAll(/\s+/g, '')}`}
              className="inline-flex items-center justify-center gap-2 border-2 border-[#B6FF00] bg-[#B6FF00] px-4 py-2.5 font-condensed text-xs font-bold uppercase tracking-wider text-[#050505] transition-colors hover:border-[#FFFFFF] hover:bg-[#FFFFFF]"
            >
              <Phone className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>DIAL DIRECTLY</span>
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex items-center justify-center gap-2 border-2 px-4 py-2.5 font-condensed text-xs font-bold uppercase tracking-wider transition-colors ${
                copied
                  ? 'border-[#10b981] bg-[#10b981] text-[#FFFFFF]'
                  : 'border-[#3F3F46] bg-[#141414] text-[#FFFFFF] hover:border-[#B6FF00] hover:text-[#B6FF00]'
              }`}
            >
              {copied ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'COPIED ✓' : 'COPY NUMBER'}</span>
            </button>
          </div>
        </div>

        {/* Instant Callback Form */}
        {callbackDone ? (
          <div className="space-y-3">
            <SuccessReplyCard
              badge="CALLBACK SCHEDULED"
              title="Front Desk Notified"
              message="Our front-desk coordinator received your number and will call you within 10 minutes."
            />
            <div className="flex justify-end">
              <BruteButton size="sm" variant="black" onClick={handleClose}>
                CLOSE
              </BruteButton>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleCallbackSubmit}
            noValidate
            className="space-y-4 border-2 border-[#050505] bg-[#FFFFFF] p-4 sm:p-5"
          >
            <div>
              <div className="font-condensed text-xs font-bold uppercase tracking-widest text-[#050505]">
                REQUEST AN INSTANT CALLBACK
              </div>
              <p className="mt-0.5 text-xs text-[#52525B]">
                Share your number and our club coordinator will call within 10 minutes.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={nameId}
                  className="mb-1 block font-condensed text-[11px] font-bold uppercase tracking-wider text-[#292929]"
                >
                  FULL NAME *
                </label>
                <input
                  id={nameId}
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    if (errors.name) setErrors((prev) => ({ ...prev, name: '' }))
                  }}
                  placeholder="Enter your name"
                  className={`w-full border-2 bg-[#FFFFFF] px-3 py-2 text-sm font-medium text-[#050505] transition-colors focus:outline-none focus:ring-2 focus:ring-[#B6FF00] ${
                    errors.name ? 'border-[#dc2626] ring-1 ring-[#dc2626]/25' : 'border-[#050505]'
                  }`}
                />
                <FieldError message={errors.name} />
              </div>
              <div>
                <label
                  htmlFor={phoneId}
                  className="mb-1 block font-condensed text-[11px] font-bold uppercase tracking-wider text-[#292929]"
                >
                  PHONE NUMBER *
                </label>
                <div className="flex items-stretch">
                  <span className="inline-flex shrink-0 select-none items-center border-2 border-r-0 border-[#050505] bg-[#E7E7E4] px-3 font-condensed text-sm font-bold text-[#050505]">
                    +91
                  </span>
                  <input
                    id={phoneId}
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => {
                      setPhone(sanitizeTenDigitPhone(e.target.value))
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }))
                    }}
                    placeholder="9811455290"
                    className={`w-full border-2 bg-[#FFFFFF] px-3 py-2 text-sm font-medium text-[#050505] transition-colors focus:outline-none focus:ring-2 focus:ring-[#B6FF00] ${
                      errors.phone ? 'border-[#dc2626] ring-1 ring-[#dc2626]/25' : 'border-[#050505]'
                    }`}
                  />
                </div>
                <FieldError message={errors.phone} />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="group flex w-full items-center justify-center gap-2 border-2 border-[#050505] bg-[#050505] py-3 font-condensed text-sm font-bold uppercase tracking-wider text-[#B6FF00] transition-colors hover:bg-[#B6FF00] hover:text-[#050505] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Phone className="h-4 w-4 stroke-[2.5]" />
              <span>{submitting ? 'SENDING…' : 'REQUEST 10-MIN CALLBACK'}</span>
              <ArrowRight className="h-4 w-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </form>
        )}
      </div>
    </BruteModal>
  )
}
