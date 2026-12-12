import { ArrowRight, Dumbbell } from 'lucide-react'
import { useState } from 'react'
import logoCrestImg from '../../assets/images/logo-crest.webp'
import { useAppContext } from '../../hooks/useAppContext'
import { formatIndianPhone, sanitizeTenDigitPhone, validateLeadFields } from '../../utils/formValidation'
import BruteButton from '../common/BruteButton'
import BruteModal from '../common/BruteModal'
import { SuccessReplyCard } from '../common/StateViews'
import { FieldError } from '../forms/BruteInput'
import BruteSelectMenu from '../forms/BruteSelectMenu'

export default function JoinAuthModal() {
  const { joinModalMode, closeJoinModal, submitJoinEnquiry, pushToast } = useAppContext()
  const isOpen = Boolean(joinModalMode)

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [selectedPlan, setSelectedPlan] = useState('APEX PRO — ₹2,999/mo')
  const [goal, setGoal] = useState('Strength & Conditioning')
  const [errors, setErrors] = useState({})
  const [submittedLead, setSubmittedLead] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const handleClose = () => {
    setSubmittedLead(null)
    setErrors({})
    closeJoinModal()
  }

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const nextErrors = validateLeadFields(
      { name: fullName, phone, email },
      { requireEmail: false, requirePhone: true },
    )
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    setSubmitting(true)
    try {
      const saved = await submitJoinEnquiry({
        name: fullName,
        phone: formatIndianPhone(phone),
        email,
        interest: `${selectedPlan} (${goal})`,
        source: 'Join Now Popup',
      })
      setSubmittedLead(saved)
      pushToast('REQUEST SUBMITTED — OUR CLUB TEAM WILL CALL YOU SHORTLY')
      setFullName('')
      setPhone('')
      setEmail('')
      setErrors({})
    } catch (error) {
      pushToast(error.message || 'REQUEST FAILED — PLEASE RETRY', 'dark')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <BruteModal
      isOpen={isOpen}
      onClose={handleClose}
      title="JOIN BRUTE|FIT"
      subtitle="DROP YOUR DETAILS — OUR TEAM WILL CONNECT WITH YOU"
    >
      {submittedLead ? (
        <div className="space-y-4">
          <SuccessReplyCard
            badge={submittedLead.status === 'REENQUIRY' ? 'ALREADY REGISTERED MEMBER' : 'JOIN REQUEST CONFIRMED'}
            referenceId={submittedLead.id}
            title={submittedLead.status === 'REENQUIRY'
              ? `Welcome back, ${submittedLead.name}`
              : `Welcome to BRUTE|FIT, ${submittedLead.name}`}
            message={submittedLead.status === 'REENQUIRY'
              ? `This mobile number is already registered. Your new enquiry has been sent to the club team for follow-up.`
              : `Our club advisor will call you shortly on ${submittedLead.phone} to finalize your plan and floor tour.`}
            meta={`Interest: ${submittedLead.interest}`}
          />

          <div className="flex justify-end pt-1">
            <BruteButton variant="black" size="sm" onClick={handleClose}>
              DONE
            </BruteButton>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
          <div className="flex items-center justify-between border-b-2 border-[#050505] pb-3">
            <div className="flex items-center gap-2">
              <img src={logoCrestImg} alt="BRUTE|FIT" className="h-7 w-auto object-contain" />
              <span className="font-condensed text-xs font-bold uppercase tracking-widest text-[#292929]">
                NO SIGNUP NEEDED • DIRECT CLUB JOIN
              </span>
            </div>
            <Dumbbell className="h-4 w-4 text-[#050505]" />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="join-pop-name"
                className="block font-condensed text-[11px] font-bold uppercase tracking-wider text-[#050505]"
              >
                FULL NAME *
              </label>
              <input
                id="join-pop-name"
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value)
                  clearError('name')
                }}
                placeholder="Aarav Sharma"
                className={`mt-1 w-full border-2 bg-[#FFFFFF] px-3 py-2 text-sm font-medium text-[#050505] transition-colors focus:outline-none focus:ring-2 focus:ring-[#B6FF00] ${
                  errors.name ? 'border-[#dc2626] ring-1 ring-[#dc2626]/25' : 'border-[#050505]'
                }`}
              />
              <FieldError message={errors.name} />
            </div>

            <div>
              <label
                htmlFor="join-pop-phone"
                className="block font-condensed text-[11px] font-bold uppercase tracking-wider text-[#050505]"
              >
                MOBILE NUMBER *
              </label>
              <div className="mt-1 flex items-stretch">
                <span className="inline-flex shrink-0 select-none items-center border-2 border-r-0 border-[#050505] bg-[#E7E7E4] px-3 font-condensed text-sm font-bold text-[#050505]">
                  +91
                </span>
                <input
                  id="join-pop-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => {
                    setPhone(sanitizeTenDigitPhone(e.target.value))
                    clearError('phone')
                  }}
                  placeholder="9876543210"
                  className={`w-full border-2 bg-[#FFFFFF] px-3 py-2 text-sm font-medium text-[#050505] transition-colors focus:outline-none focus:ring-2 focus:ring-[#B6FF00] ${
                    errors.phone ? 'border-[#dc2626] ring-1 ring-[#dc2626]/25' : 'border-[#050505]'
                  }`}
                />
              </div>
              <FieldError message={errors.phone} />
            </div>
          </div>

          <div>
            <label
              htmlFor="join-pop-email"
              className="block font-condensed text-[11px] font-bold uppercase tracking-wider text-[#050505]"
            >
              EMAIL ADDRESS (OPTIONAL)
            </label>
            <input
              id="join-pop-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                clearError('email')
              }}
              placeholder="you@example.com"
              className={`mt-1 w-full border-2 bg-[#FFFFFF] px-3 py-2 text-sm font-medium text-[#050505] transition-colors focus:outline-none focus:ring-2 focus:ring-[#B6FF00] ${
                errors.email ? 'border-[#dc2626] ring-1 ring-[#dc2626]/25' : 'border-[#050505]'
              }`}
            />
            <FieldError message={errors.email} />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="join-pop-plan"
                className="block font-condensed text-[11px] font-bold uppercase tracking-wider text-[#050505]"
              >
                PREFERRED PLAN
              </label>
              <BruteSelectMenu
                id="join-pop-plan"
                label="PREFERRED PLAN"
                options={[
                  'IRON ACCESS — ₹1,499/mo',
                  'APEX PRO — ₹2,999/mo',
                  'FOUNDER ELITE — ₹5,499/mo',
                  '1-Day Free Trial Pass',
                ]}
                value={selectedPlan}
                onChange={setSelectedPlan}
              />
            </div>

            <div>
              <label
                htmlFor="join-pop-goal"
                className="block font-condensed text-[11px] font-bold uppercase tracking-wider text-[#050505]"
              >
                TRAINING GOAL
              </label>
              <BruteSelectMenu
                id="join-pop-goal"
                label="TRAINING GOAL"
                options={[
                  'Strength & Conditioning',
                  'Fat Loss & HIIT',
                  'Powerlifting & Olympic',
                  'Personal Training',
                ]}
                value={goal}
                onChange={setGoal}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="group brute-angle-both mt-2 flex w-full items-center justify-center gap-2 bg-[#B6FF00] py-3.5 font-display text-2xl uppercase tracking-wider text-[#050505] transition-all duration-200 hover:bg-[#050505] hover:text-[#B6FF00] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>{submitting ? 'SUBMITTING…' : 'SUBMIT JOIN REQUEST'}</span>
            <ArrowRight className="h-5 w-5 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </form>
      )}
    </BruteModal>
  )
}
