import { CheckCircle2, CreditCard, ShieldCheck, Tag } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import BruteButton from '../../components/common/BruteButton'
import BruteModal from '../../components/common/BruteModal'
import { CUSTOMER_PLANS_CATALOG, PROMO_CODES } from '../../data/customerPortalData'
import { useAppContext } from '../../hooks/useAppContext'
import { formatCurrency } from '../../utils/formatters'

const BILLING_MAP = {
  monthly: { label: 'Monthly', field: 'monthlyPrice', days: 30 },
  quarterly: { label: 'Quarterly', field: 'quarterlyPrice', days: 90 },
  yearly: { label: 'Yearly', field: 'yearlyPrice', days: 365 },
}

export default function CustomerRenewPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { customerMembership, renewCustomerMembership, pushToast } = useAppContext()

  const initialPlan = searchParams.get('plan') || customerMembership.planId || 'beast-pro'
  const initialCycle = searchParams.get('cycle') || 'monthly'

  const [selectedPlanId, setSelectedPlanId] = useState(
    CUSTOMER_PLANS_CATALOG.some((p) => p.id === initialPlan) ? initialPlan : 'beast-pro',
  )
  const [cycle, setCycle] = useState(BILLING_MAP[initialCycle] ? initialCycle : 'monthly')
  const [paymentMethod, setPaymentMethod] = useState('UPI • Razorpay')
  const [promoInput, setPromoInput] = useState('')
  const [appliedPromo, setAppliedPromo] = useState(null)
  const [issuedReceiptNo, setIssuedReceiptNo] = useState('')

  const selectedPlan =
    CUSTOMER_PLANS_CATALOG.find((p) => p.id === selectedPlanId) || CUSTOMER_PLANS_CATALOG[1]
  const cycleMeta = BILLING_MAP[cycle] || BILLING_MAP.monthly

  const baseTotal = selectedPlan[cycleMeta.field]
  const discountAmt = appliedPromo ? Math.round(baseTotal * appliedPromo.rate) : 0
  const finalAmount = Math.max(0, baseTotal - discountAmt)
  const subtotal = Math.round(finalAmount / 1.18)
  const gstAmount = finalAmount - subtotal

  const handleApplyPromo = (e) => {
    e.preventDefault()
    const code = promoInput.trim().toUpperCase()
    if (!code) return
    if (PROMO_CODES[code]) {
      setAppliedPromo({ code, rate: PROMO_CODES[code] })
      pushToast(`PROMO ${code} APPLIED — ${Math.round(PROMO_CODES[code] * 100)}% OFF`)
    } else {
      pushToast('INVALID PROMO — TRY BRUTE20 OR IRON10', 'dark')
    }
  }

  const handleConfirmRenewal = () => {
    const rec = renewCustomerMembership({
      planId: selectedPlan.id,
      planName: selectedPlan.name,
      billingCycle: cycleMeta.label,
      extraDays: cycleMeta.days,
      amount: finalAmount,
      subtotal,
      gstAmount,
      method: paymentMethod,
    })
    setIssuedReceiptNo(rec)
  }

  return (
    <div className="space-y-6">
      <div className="border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]">
        <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
          RAZORPAY-READY CHECKOUT
        </div>
        <h1 className="mt-1 font-display text-4xl uppercase leading-none text-[#050505]">
          RENEW OR UPGRADE MEMBERSHIP
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Configuration */}
        <div className="space-y-6 lg:col-span-7">
          {/* Step 1: Plan Selector */}
          <div className="border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[5px_5px_0_#050505]">
            <h2 className="font-display text-2xl uppercase">1. SELECT MEMBERSHIP TIER</h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {CUSTOMER_PLANS_CATALOG.map((plan) => (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlanId(plan.id)}
                  className={`border-2 border-[#050505] p-4 text-left transition-all ${
                    selectedPlanId === plan.id
                      ? 'bg-[#B6FF00] text-[#050505] shadow-[4px_4px_0_#050505]'
                      : 'bg-[#E7E7E4] text-[#050505] hover:bg-[#FFFFFF]'
                  }`}
                >
                  <div className="font-display text-2xl uppercase">{plan.name}</div>
                  <div className="mt-1 font-condensed text-sm font-bold">
                    {formatCurrency(plan[cycleMeta.field])}
                  </div>
                </button>
              ))}
            </div>

            <h2 className="mt-6 font-display text-2xl uppercase">2. SELECT DURATION</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {Object.entries(BILLING_MAP).map(([key, meta]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCycle(key)}
                  className={`border-2 border-[#050505] px-4 py-2 font-condensed text-xs font-bold uppercase tracking-wider ${
                    cycle === key
                      ? 'bg-[#050505] text-[#B6FF00]'
                      : 'bg-[#FFFFFF] text-[#050505] hover:bg-[#B6FF00]'
                  }`}
                >
                  {meta.label} (+{meta.days} DAYS)
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Payment Mode + Promo */}
          <div className="border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[5px_5px_0_#050505]">
            <h2 className="font-display text-2xl uppercase">3. PAYMENT METHOD</h2>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {['UPI • Razorpay', 'Card • Visa/Mastercard', 'NetBanking • Instant'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPaymentMethod(m)}
                  className={`border-2 border-[#050505] px-3 py-3 text-left font-condensed text-xs font-bold uppercase ${
                    paymentMethod === m
                      ? 'bg-[#050505] text-[#B6FF00]'
                      : 'bg-[#E7E7E4] text-[#050505] hover:bg-[#B6FF00]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <form onSubmit={handleApplyPromo} className="mt-6">
              <label
                htmlFor="promo-code-input"
                className="flex items-center gap-1.5 font-condensed text-xs font-bold uppercase tracking-wider text-[#292929]"
              >
                <Tag className="h-3.5 w-3.5" />
                <span>PROMO CODE (TRY: BRUTE20 OR IRON10)</span>
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="promo-code-input"
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="ENTER PROMO CODE"
                  className="flex-1 border-2 border-[#050505] bg-[#FFFFFF] px-3.5 py-2.5 text-sm font-bold uppercase text-[#050505] focus:outline-none focus:shadow-[3px_3px_0_#B6FF00]"
                />
                <BruteButton type="submit" variant="black">
                  APPLY
                </BruteButton>
              </div>
            </form>
          </div>
        </div>

        {/* Right Summary Card */}
        <div className="flex flex-col justify-between border-4 border-[#050505] bg-[#050505] p-6 text-[#FFFFFF] shadow-[6px_6px_0_#B6FF00] lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b-2 border-[#292929] pb-3">
              <span className="font-condensed text-xs font-bold uppercase tracking-widest text-[#B6FF00]">
                CHECKOUT SUMMARY
              </span>
              <ShieldCheck className="h-5 w-5 text-[#B6FF00]" />
            </div>

            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[#D6D6D2]">Selected Plan</span>
                <span className="font-bold uppercase">
                  {selectedPlan.name} ({cycleMeta.label})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#D6D6D2]">Base Taxable Value</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#D6D6D2]">GST (18% Included)</span>
                <span>{formatCurrency(gstAmount)}</span>
              </div>
              {appliedPromo && (
                <div className="flex justify-between text-[#B6FF00]">
                  <span>Promo ({appliedPromo.code})</span>
                  <span>-{formatCurrency(discountAmt)}</span>
                </div>
              )}
              <div className="flex justify-between border-t-2 border-[#292929] pt-4">
                <span className="font-display text-2xl uppercase">TOTAL PAYABLE</span>
                <span className="font-display text-4xl uppercase text-[#B6FF00]">
                  {formatCurrency(finalAmount)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-3">
            <BruteButton variant="lime" size="lg" className="w-full" angled onClick={handleConfirmRenewal}>
              <CreditCard className="h-4 w-4 stroke-[2.5]" />
              <span>PAY &amp; ACTIVATE PASS</span>
            </BruteButton>
            <p className="text-center font-condensed text-[11px] uppercase tracking-wider text-[#D6D6D2]">
              INSTANT EXTENSION • GST INVOICE GENERATED AUTOMATICALLY
            </p>
          </div>
        </div>
      </div>

      {/* Confirmation Receipt Modal */}
      <BruteModal
        isOpen={Boolean(issuedReceiptNo)}
        title="RENEWAL CONFIRMED"
        subtitle={`RECEIPT NO: ${issuedReceiptNo}`}
        onClose={() => setIssuedReceiptNo('')}
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 border-2 border-[#050505] bg-[#B6FF00] p-4">
            <CheckCircle2 className="h-7 w-7 shrink-0 text-[#050505]" />
            <div className="font-condensed text-sm font-bold uppercase text-[#050505]">
              {selectedPlan.name} ({cycleMeta.label}) IS ACTIVE • +{cycleMeta.days} DAYS CREDITED
            </div>
          </div>
          <p className="text-sm text-[#292929]">
            Paid <strong>{formatCurrency(finalAmount)}</strong> via <strong>{paymentMethod}</strong>.
            Your official GST Tax Invoice has been saved to My Receipts.
          </p>
          <div className="flex justify-end gap-3 border-t-2 border-[#050505] pt-4">
            <BruteButton variant="outlineDark" onClick={() => setIssuedReceiptNo('')}>
              CLOSE
            </BruteButton>
            <BruteButton
              variant="lime"
              onClick={() => {
                setIssuedReceiptNo('')
                navigate('/customer/receipts')
              }}
            >
              VIEW MY RECEIPTS
            </BruteButton>
          </div>
        </div>
      </BruteModal>
    </div>
  )
}
