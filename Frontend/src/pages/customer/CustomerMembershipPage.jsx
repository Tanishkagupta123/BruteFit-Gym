import { Calendar, Check, PauseCircle, RefreshCw, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import BruteButton from '../../components/common/BruteButton'
import BruteModal from '../../components/common/BruteModal'
import StatusBadge from '../../components/common/StatusBadge'
import BruteInput from '../../components/forms/BruteInput'
import { useAppContext } from '../../hooks/useAppContext'
import { formatCurrency, formatShortDate } from '../../utils/formatters'

export default function CustomerMembershipPage() {
  const {
    memberProfile,
    customerMembership,
    setCustomerMembership,
    toggleAutoRenew,
    pushToast,
  } = useAppContext()
  const [freezeOpen, setFreezeOpen] = useState(false)
  const [freezeDays, setFreezeDays] = useState('7')

  const handleFreezeSubmit = (e) => {
    e.preventDefault()
    const days = Math.min(15, Math.max(1, Number(freezeDays) || 7))
    setCustomerMembership((prev) => ({
      ...prev,
      freezeDaysUsed: Math.min(prev.freezeDaysMax, prev.freezeDaysUsed + days),
      daysRemaining: prev.daysRemaining + days,
    }))
    pushToast(`MEMBERSHIP PAUSED FOR ${days} DAYS — EXPIRY EXTENDED`)
    setFreezeOpen(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]">
        <div>
          <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
            PLAN DETAILS &amp; ACCESS CONTROL
          </div>
          <h1 className="mt-1 font-display text-4xl uppercase leading-none text-[#050505]">
            MY MEMBERSHIP
          </h1>
        </div>

        <div className="flex flex-wrap gap-3">
          <BruteButton variant="outlineDark" onClick={() => setFreezeOpen(true)}>
            <PauseCircle className="h-4 w-4" />
            <span>FREEZE PASS</span>
          </BruteButton>
          <BruteButton variant="lime" to="/customer/renew" angled>
            <RefreshCw className="h-4 w-4" />
            <span>RENEW NOW</span>
          </BruteButton>
        </div>
      </div>

      {/* Main Membership Card */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="border-4 border-[#050505] bg-[#050505] p-7 text-[#FFFFFF] shadow-[6px_6px_0_#B6FF00] lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#292929] pb-5">
            <div>
              <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#B6FF00]">
                {memberProfile.clubName}
              </div>
              <h2 className="mt-1 font-display text-5xl uppercase leading-none">
                {customerMembership.planName}
              </h2>
            </div>
            <StatusBadge status={customerMembership.status} />
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="border-2 border-[#292929] bg-[#111111] p-3">
              <div className="font-condensed text-[11px] font-bold uppercase text-[#D6D6D2]">
                BILLING
              </div>
              <div className="mt-1 font-display text-2xl uppercase text-[#B6FF00]">
                {customerMembership.billingCycle}
              </div>
            </div>

            <div className="border-2 border-[#292929] bg-[#111111] p-3">
              <div className="font-condensed text-[11px] font-bold uppercase text-[#D6D6D2]">
                RATE
              </div>
              <div className="mt-1 font-display text-2xl uppercase">
                {formatCurrency(customerMembership.monthlyPrice)}
              </div>
            </div>

            <div className="border-2 border-[#292929] bg-[#111111] p-3">
              <div className="font-condensed text-[11px] font-bold uppercase text-[#D6D6D2]">
                START DATE
              </div>
              <div className="mt-1 font-condensed text-base font-bold uppercase">
                {formatShortDate(customerMembership.startDate)}
              </div>
            </div>

            <div className="border-2 border-[#292929] bg-[#111111] p-3">
              <div className="font-condensed text-[11px] font-bold uppercase text-[#D6D6D2]">
                EXPIRY DATE
              </div>
              <div className="mt-1 font-condensed text-base font-bold uppercase text-[#B6FF00]">
                {formatShortDate(customerMembership.expiryDate)}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t-2 border-[#292929] pt-5">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-[#B6FF00]" />
              <div>
                <div className="font-condensed text-sm font-bold uppercase">
                  {customerMembership.daysRemaining} DAYS REMAINING ON ACTIVE CYCLE
                </div>
                <div className="text-xs text-[#D6D6D2]">
                  Freeze allowance used: {customerMembership.freezeDaysUsed} /{' '}
                  {customerMembership.freezeDaysMax} days
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleAutoRenew}
              className={`border-2 px-4 py-2 font-condensed text-xs font-bold uppercase tracking-wider transition-colors ${
                customerMembership.autoRenew
                  ? 'border-[#B6FF00] bg-[#B6FF00] text-[#050505]'
                  : 'border-[#FFFFFF] bg-transparent text-[#FFFFFF] hover:border-[#B6FF00]'
              }`}
            >
              AUTO-RENEW: {customerMembership.autoRenew ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Included Privileges */}
        <div className="flex flex-col justify-between border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505] lg:col-span-5">
          <div>
            <div className="flex items-center gap-2 border-b-2 border-[#050505] pb-3">
              <ShieldCheck className="h-5 w-5" />
              <h3 className="font-display text-3xl uppercase">INCLUDED PERKS</h3>
            </div>

            <ul className="mt-5 space-y-3">
              {customerMembership.perks.map((perk) => (
                <li
                  key={perk}
                  className="flex items-center gap-3 font-condensed text-sm font-bold uppercase text-[#050505]"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center border-2 border-[#050505] bg-[#B6FF00]">
                    <Check className="h-4 w-4 stroke-[3]" />
                  </span>
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex flex-wrap gap-3 border-t-2 border-[#050505] pt-4">
            <BruteButton to="/customer/plans" variant="black" size="sm">
              COMPARE ALL PLANS
            </BruteButton>
            <BruteButton to="/customer/payments" variant="outlineDark" size="sm">
              BILLING LEDGER
            </BruteButton>
          </div>
        </div>
      </div>

      {/* Freeze Pass Modal */}
      <BruteModal
        isOpen={freezeOpen}
        title="FREEZE / PAUSE MEMBERSHIP"
        subtitle={`REMAINING ALLOWANCE: ${
          customerMembership.freezeDaysMax - customerMembership.freezeDaysUsed
        } DAYS`}
        onClose={() => setFreezeOpen(false)}
      >
        <form onSubmit={handleFreezeSubmit} className="space-y-4">
          <p className="text-sm text-[#292929]">
            Travelling or recovering? Pause your pass for up to 15 days per billing cycle and your
            expiry date automatically shifts forward.
          </p>
          <BruteInput
            id="freeze-days-input"
            type="number"
            label="Freeze Duration (Days)"
            min={1}
            max={15}
            value={freezeDays}
            onChange={(e) => setFreezeDays(e.target.value)}
            required
          />
          <BruteInput
            id="freeze-reason-input"
            label="Reason (Optional)"
            placeholder="Travel / Injury recovery"
          />
          <div className="flex justify-end gap-3 border-t-2 border-[#050505] pt-4">
            <BruteButton variant="outlineDark" onClick={() => setFreezeOpen(false)}>
              CANCEL
            </BruteButton>
            <BruteButton type="submit" variant="lime" angled>
              CONFIRM FREEZE
            </BruteButton>
          </div>
        </form>
      </BruteModal>
    </div>
  )
}
