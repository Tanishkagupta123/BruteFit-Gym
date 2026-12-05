import { ArrowRight, Clock, Copy, Phone } from 'lucide-react'
import { useState } from 'react'
import { BRUTEFIT_LOCATION_CONFIG } from '../../data/gymLocationConfig'
import { useAppContext } from '../../hooks/useAppContext'
import { sanitizePhoneInput, validateLeadFields } from '../../utils/formValidation'
import BruteButton from '../common/BruteButton'
import BruteModal from '../common/BruteModal'
import { SuccessReplyCard } from '../common/StateViews'
import { FieldError } from '../forms/BruteInput'

export default function CallNowModal() {
  const { callModalOpen, closeCallModal, submitJoinEnquiry, pushToast } = useAppContext()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [errors, setErrors] = useState({})
  const [callbackDone, setCallbackDone] = useState(false)

  const handleClose = () => {
    setCallbackDone(false)
    setErrors({})
    closeCallModal()
  }

  const handleCopy = () => {
    navigator.clipboard?.writeText(BRUTEFIT_LOCATION_CONFIG.contactNumber)
    pushToast(`COPIED NUMBER — ${BRUTEFIT_LOCATION_CONFIG.contactNumber}`)
  }

  const handleCallbackSubmit = (e) => {
    e.preventDefault()
    const nextErrors = validateLeadFields(
      { name, phone, email: '' },
      { requireEmail: false, requirePhone: true },
    )
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    submitJoinEnquiry({
      name,
      phone,
      interest: 'Instant Phone Callback Request',
      source: 'Call Now Popup',
    })
    setCallbackDone(true)
    pushToast('CALLBACK SCHEDULED — FRONT DESK WILL CALL WITHIN 10 MIN')
    setName('')
    setPhone('')
    setErrors({})
  }

  return (
    <BruteModal
      isOpen={callModalOpen}
      onClose={handleClose}
      title="CALL BRUTE|FIT DESK"
      subtitle="INSTANT HELPLINE & 10-MINUTE CALLBACK"
    >
      <div className="space-y-5">
        {/* Direct Phone Card */}
        <div className="border-4 border-[#050505] bg-[#050505] p-5 text-[#FFFFFF] shadow-[5px_5px_0_#B6FF00]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-condensed text-xs font-bold uppercase tracking-widest text-[#B6FF00]">
                {BRUTEFIT_LOCATION_CONFIG.clubName}
              </div>
              <div className="mt-1 font-display text-4xl uppercase tracking-wide text-[#FFFFFF]">
                {BRUTEFIT_LOCATION_CONFIG.contactNumber}
              </div>
              <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[#D6D6D2]">
                <Clock className="h-3.5 w-3.5 text-[#B6FF00]" />
                <span>{BRUTEFIT_LOCATION_CONFIG.openingHours}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <a
                href={`tel:${BRUTEFIT_LOCATION_CONFIG.contactNumber.replaceAll(/\s+/g, '')}`}
                className="inline-flex items-center justify-center gap-2 border-2 border-[#B6FF00] bg-[#B6FF00] px-4 py-2 font-condensed text-xs font-bold uppercase tracking-wider text-[#050505] hover:bg-[#FFFFFF]"
              >
                <Phone className="h-3.5 w-3.5 stroke-[2.5]" />
                <span>DIAL DIRECTLY</span>
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-1.5 border border-[#292929] bg-[#141414] px-4 py-1.5 font-condensed text-[11px] font-bold uppercase text-[#FFFFFF] hover:border-[#B6FF00] hover:text-[#B6FF00]"
              >
                <Copy className="h-3 w-3" />
                <span>COPY NUMBER</span>
              </button>
            </div>
          </div>
        </div>

        {/* Instant Callback Form */}
        {callbackDone ? (
          <div className="space-y-3 border-t-2 border-[#050505] pt-4">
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
          <form onSubmit={handleCallbackSubmit} noValidate className="space-y-3 border-t-2 border-[#050505] pt-4">
            <div className="font-condensed text-xs font-bold uppercase tracking-widest text-[#292929]">
              OR REQUEST AN INSTANT FRONT-DESK CALLBACK
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    if (errors.name) setErrors((prev) => ({ ...prev, name: '' }))
                  }}
                  placeholder="YOUR NAME *"
                  className={`w-full border-2 bg-[#FFFFFF] px-3 py-2 text-sm font-medium text-[#050505] transition-colors focus:outline-none focus:ring-2 focus:ring-[#B6FF00] ${
                    errors.name ? 'border-[#dc2626] ring-1 ring-[#dc2626]/25' : 'border-[#050505]'
                  }`}
                />
                <FieldError message={errors.name} />
              </div>
              <div>
                <input
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(sanitizePhoneInput(e.target.value))
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }))
                  }}
                  placeholder="YOUR PHONE NUMBER *"
                  className={`w-full border-2 bg-[#FFFFFF] px-3 py-2 text-sm font-medium text-[#050505] transition-colors focus:outline-none focus:ring-2 focus:ring-[#B6FF00] ${
                    errors.phone ? 'border-[#dc2626] ring-1 ring-[#dc2626]/25' : 'border-[#050505]'
                  }`}
                />
                <FieldError message={errors.phone} />
              </div>
            </div>
            <button
              type="submit"
              className="group brute-angle-both flex w-full items-center justify-center gap-2 border-2 border-[#050505] bg-[#050505] py-3 font-condensed text-sm font-bold uppercase tracking-wider text-[#B6FF00] transition-colors hover:bg-[#B6FF00] hover:text-[#050505]"
            >
              <Phone className="h-4 w-4 stroke-[2.5]" />
              <span>REQUEST 10-MIN CALLBACK</span>
              <ArrowRight className="h-4 w-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </form>
        )}
      </div>
    </BruteModal>
  )
}
