import { ArrowRight, Check } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BruteButton from '../../components/common/BruteButton'
import { CUSTOMER_PLANS_CATALOG } from '../../data/customerPortalData'
import { useAppContext } from '../../hooks/useAppContext'
import { formatCurrency } from '../../utils/formatters'

const CYCLES = [
  { id: 'monthly', label: 'MONTHLY', field: 'monthlyPrice', suffix: '/MO' },
  { id: 'quarterly', label: 'QUARTERLY (SAVE 10%)', field: 'quarterlyPrice', suffix: '/3 MO' },
  { id: 'yearly', label: 'YEARLY (SAVE 18%)', field: 'yearlyPrice', suffix: '/YR' },
]

export default function CustomerPlansPage() {
  const { customerMembership } = useAppContext()
  const navigate = useNavigate()
  const [cycle, setCycle] = useState('monthly')

  const activeCycle = CYCLES.find((c) => c.id === cycle) || CYCLES[0]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]">
        <div>
          <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
            COMPARE &amp; UPGRADE TIERS
          </div>
          <h1 className="mt-1 font-display text-4xl uppercase leading-none text-[#050505]">
            BROWSE PLANS
          </h1>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CYCLES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCycle(item.id)}
              className={`border-2 border-[#050505] px-3.5 py-2 font-condensed text-xs font-bold uppercase tracking-wider transition-colors ${
                cycle === item.id
                  ? 'bg-[#050505] text-[#B6FF00]'
                  : 'bg-[#E7E7E4] text-[#050505] hover:bg-[#B6FF00]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3 Plan Comparison Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {CUSTOMER_PLANS_CATALOG.map((plan) => {
          const isCurrent = customerMembership.planId === plan.id
          const isHighlight = plan.id === 'beast-pro'

          return (
            <div
              key={plan.id}
              className={`flex flex-col justify-between border-4 border-[#050505] p-6 transition-transform duration-200 hover:-translate-y-1 ${
                isHighlight
                  ? 'bg-[#050505] text-[#FFFFFF] shadow-[6px_6px_0_#B6FF00]'
                  : 'bg-[#FFFFFF] text-[#050505] shadow-[6px_6px_0_#050505]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`border-2 px-2.5 py-0.5 font-condensed text-[11px] font-bold uppercase tracking-wider ${
                      isHighlight
                        ? 'border-[#B6FF00] bg-[#B6FF00] text-[#050505]'
                        : 'border-[#050505] bg-[#E7E7E4] text-[#050505]'
                    }`}
                  >
                    {plan.badge}
                  </span>
                  {isCurrent && (
                    <span className="border-2 border-[#050505] bg-[#B6FF00] px-2.5 py-0.5 font-condensed text-[11px] font-bold uppercase text-[#050505]">
                      CURRENT PLAN
                    </span>
                  )}
                </div>

                <h2 className="mt-4 font-display text-4xl uppercase leading-none">{plan.name}</h2>
                <p
                  className={`mt-2 text-sm ${
                    isHighlight ? 'text-[#D6D6D2]' : 'text-[#292929]'
                  }`}
                >
                  {plan.tagline}
                </p>

                <div className="mt-5 border-y-2 border-current/20 py-4">
                  <span className="font-display text-5xl uppercase">
                    {formatCurrency(plan[activeCycle.field])}
                  </span>
                  <span className="ml-1 font-condensed text-sm font-bold uppercase">
                    {activeCycle.suffix}
                  </span>
                </div>

                <ul className="mt-5 space-y-3 text-sm">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center ${
                          isHighlight ? 'bg-[#B6FF00] text-[#050505]' : 'bg-[#050505] text-[#B6FF00]'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 pt-2">
                <BruteButton
                  variant={isHighlight ? 'lime' : 'black'}
                  className="w-full"
                  onClick={() => navigate(`/customer/renew?plan=${plan.id}&cycle=${cycle}`)}
                >
                  <span>{isCurrent ? 'EXTEND THIS PLAN' : 'SELECT & CHECKOUT'}</span>
                  <ArrowRight className="h-4 w-4 stroke-[2.5]" />
                </BruteButton>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
