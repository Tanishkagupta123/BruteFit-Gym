import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, CheckCircle2, ChevronDown } from 'lucide-react'
import { useEffect, useState } from 'react'
import membershipHeroImg from '../../assets/images/membership-hero.webp'
import BruteButton from '../../components/common/BruteButton'
import BruteModal from '../../components/common/BruteModal'
import { BruteHeroFrame, BruteKineticTicker, BruteReveal, BruteStatStrip } from '../../components/common/MotionPrimitives'
import { BookingConfirmationTicket } from '../../components/common/StateViews'
import BruteInput from '../../components/forms/BruteInput'
import {
  MEMBERSHIP_COMPARISON,
  MEMBERSHIP_FAQS,
  MEMBERSHIP_TIERS,
} from '../../data/publicPagesData'
import { useAppContext } from '../../hooks/useAppContext'
import { formatCurrency } from '../../utils/formatters'
import { formatIndianPhone, sanitizeTenDigitPhone, validateLeadFields } from '../../utils/formValidation'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'
import apiClient from '../../services/apiClient'

export default function MembershipPage() {
  const [billing, setBilling] = useState('annual')
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [reservedPass, setReservedPass] = useState(null)
  const [planForm, setPlanForm] = useState({ name: '', phone: '', email: '' })
  const [planErrors, setPlanErrors] = useState({})
  const [openFaqs, setOpenFaqs] = useState([0])
  const [tiers, setTiers] = useState(MEMBERSHIP_TIERS)
  const { submitJoinEnquiry, pushToast } = useAppContext()

  useEffect(() => {
    apiClient.get('/public/plans/').then(({ data }) => {
      if (Array.isArray(data)) setTiers(data.map((plan) => ({
        id: plan.id,
        name: plan.name,
        badge: plan.badge,
        monthly: Number(plan.monthly_price),
        annual: Number(plan.yearly_price || Number(plan.monthly_price) * 12),
        duration: 'MONTHLY / ANNUAL',
        description: plan.description,
        features: plan.features || [],
        featured: plan.featured,
      })))
    }).catch(() => {})
  }, [])

  const toggleFaq = (idx) => {
    setOpenFaqs((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx],
    )
  }

  const handlePlanSubmit = async (e) => {
    e.preventDefault()
    if (!selectedPlan) return
    const nextErrors = validateLeadFields({
      name: planForm.name,
      phone: planForm.phone,
      email: planForm.email,
    })
    if (Object.keys(nextErrors).length > 0) {
      setPlanErrors(nextErrors)
      return
    }
    try {
      const saved = await submitJoinEnquiry({
        name: planForm.name,
        phone: formatIndianPhone(planForm.phone),
        email: planForm.email,
        interest: `${selectedPlan.name} (${formatCurrency(selectedPlan.price)} / ${billing === 'annual' ? 'YEAR' : 'MONTH'})`,
        source: 'Membership Plan Modal',
      })
      setReservedPass({
        ...saved,
        planName: selectedPlan.name,
        priceLabel: `${formatCurrency(selectedPlan.price)} / ${billing === 'annual' ? 'YEAR' : 'MONTH'}`,
      })
      setPlanForm({ name: '', phone: '', email: '' })
      setPlanErrors({})
    } catch (error) {
      pushToast(error.message || 'PLAN REQUEST COULD NOT BE SENT — PLEASE RETRY', 'dark')
    }
  }

  return (
    <div className="w-full min-w-0 overflow-x-clip bg-[#050505] text-[#FFFFFF]">
      {/* 1. HERO BANNER */}
      <section className="border-b-4 border-[#050505] bg-[#050505]">
        <div className="mx-auto grid w-full grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-12 lg:px-8 lg:py-14">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: EASE_INDUSTRIAL }}
            className="space-y-5 lg:col-span-6"
          >
            <div className="inline-block border-2 border-[#B6FF00] px-3 py-1 font-condensed text-xs font-bold uppercase tracking-widest text-[#B6FF00]">
              04 / ACCESS TIERS &amp; PRICING
            </div>
            <h1 className="font-display text-5xl uppercase leading-[1.04] tracking-tight text-[#FFFFFF] sm:text-7xl lg:text-[84px]">
              INVEST IN
              <br />
              <span className="text-[#B6FF00]">DISCIPLINE.</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#E7E7E4]">
              Transparent gym memberships with zero hidden fees or long-term contracts. Upgrade, pause, and receive instant digital GST receipts directly from our club desk.
            </p>

            {/* Billing Switcher (Physical Toggle + Sliding Thumb Effect) */}
            <div className="inline-flex flex-wrap items-center gap-3 border-4 border-[#FFFFFF] bg-[#050505] p-2 shadow-[5px_5px_0_#B6FF00]">
              <button
                type="button"
                onClick={() => setBilling('monthly')}
                className={`px-3 py-1.5 font-condensed text-xs font-bold uppercase tracking-wider transition-colors duration-200 ${
                  billing === 'monthly'
                    ? 'text-[#B6FF00]'
                    : 'text-[#D6D6D2] hover:text-[#FFFFFF]'
                }`}
              >
                MONTHLY BILLING
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={billing === 'annual'}
                aria-label="Toggle between monthly and annual billing"
                onClick={() => setBilling((prev) => (prev === 'annual' ? 'monthly' : 'annual'))}
                className={`relative flex h-8 w-16 items-center border-2 p-1 transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B6FF00] ${
                  billing === 'annual'
                    ? 'justify-end border-[#B6FF00] bg-[#B6FF00]'
                    : 'justify-start border-[#FFFFFF] bg-[#292929]'
                }`}
              >
                <motion.span
                  layout
                  transition={{ type: 'spring', stiffness: 520, damping: 32 }}
                  className={`block h-5 w-5 border-2 ${
                    billing === 'annual'
                      ? 'border-[#050505] bg-[#050505]'
                      : 'border-[#050505] bg-[#B6FF00]'
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={() => setBilling('annual')}
                className={`inline-flex items-center gap-2 px-3 py-1.5 font-condensed text-xs font-bold uppercase tracking-wider transition-colors duration-200 ${
                  billing === 'annual'
                    ? 'text-[#B6FF00]'
                    : 'text-[#D6D6D2] hover:text-[#FFFFFF]'
                }`}
              >
                <span>ANNUAL BILLING</span>
                <span className="bg-[#B6FF00] px-1.5 py-0.5 text-[10px] font-bold text-[#050505]">
                  SAVE 20%
                </span>
              </button>
            </div>
          </motion.div>

          <BruteHeroFrame
            src={membershipHeroImg}
            alt="Athletes scanning smart QR pass entering BRUTE FIT gym floor"
            badgeLeft="ALL-ACCESS MEMBERSHIPS"
            badgeRight="QR SMART ENTRY"
            heightClass="h-[360px]"
            offset={20}
          />
        </div>

        {/* Lime Perks Strip */}
        <BruteStatStrip
          items={['ZERO JOINING FEE', '24/7 KEYCARD ACCESS', 'FREE INBODY SCAN', 'CANCEL ANYTIME']}
        />
        <BruteKineticTicker />
      </section>

      {/* 2. PRICING TIERS */}
      <section className="border-b-4 border-[#050505] bg-concrete py-12 text-[#050505] lg:py-16">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          {tiers.length === 0 ? (
            <div className="border-4 border-[#050505] bg-[#FFFFFF] p-8 text-center shadow-[6px_6px_0_#050505]">
              <div className="font-display text-3xl uppercase">MEMBERSHIP PLANS UPDATING</div>
              <p className="mt-2 text-sm text-[#292929]">
                New seasonal membership tiers and club packages are being finalized. Contact our front desk for immediate pricing and trial access.
              </p>
            </div>
          ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {tiers.map((tier, idx) => {
              const isAnnual = billing === 'annual'
              const price = isAnnual ? tier.annual : tier.monthly
              const fullYearTotal = tier.monthly * 12
              const annualSavings = fullYearTotal - tier.annual
              const effectiveMonthly = Math.round(tier.annual / 12)
              return (
                <motion.div
                  key={tier.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.45, delay: idx * 0.09, ease: EASE_INDUSTRIAL }}
                  whileHover={{ x: -3, y: -5 }}
                  className={`flex flex-col justify-between border-4 border-[#050505] p-7 ${
                    tier.featured
                      ? 'bg-[#050505] text-[#FFFFFF] shadow-[8px_8px_0_#B6FF00]'
                      : 'bg-[#FFFFFF] text-[#050505] shadow-[6px_6px_0_#050505]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 border-b-2 border-current/20 pb-3">
                      <span className="font-condensed text-xs font-bold uppercase tracking-widest">
                        {tier.duration}
                      </span>
                      <span
                        className={`border-2 px-2.5 py-0.5 font-condensed text-xs font-bold uppercase ${
                          tier.featured
                            ? 'border-[#B6FF00] bg-[#B6FF00] text-[#050505]'
                            : 'border-[#050505] bg-[#E7E7E4] text-[#050505]'
                        }`}
                      >
                        {tier.badge}
                      </span>
                    </div>

                    <h2
                      className={`mt-4 font-display text-4xl uppercase ${
                        tier.featured ? 'text-[#B6FF00]' : 'text-[#050505]'
                      }`}
                    >
                      {tier.name}
                    </h2>

                    <div className="mt-3 flex items-baseline gap-2 overflow-hidden">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={`${tier.id}-${billing}`}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -12 }}
                          transition={{ duration: 0.2, ease: EASE_INDUSTRIAL }}
                          className="inline-block font-display text-5xl sm:text-6xl"
                        >
                          {formatCurrency(price)}
                        </motion.span>
                      </AnimatePresence>
                      <span className="font-condensed text-xs font-bold uppercase opacity-75">
                        {isAnnual ? '/ YEAR' : '/ MONTH'}
                      </span>
                    </div>

                    <div
                      className={`mt-1.5 flex flex-wrap items-center gap-2 font-condensed text-xs font-bold uppercase tracking-wider ${
                        tier.featured ? 'text-[#B6FF00]' : 'text-[#292929]'
                      }`}
                    >
                      {isAnnual ? (
                        <>
                          <span className="line-through opacity-60">
                            {formatCurrency(fullYearTotal)}
                          </span>
                          <span>
                            SAVE {formatCurrency(annualSavings)} (20% OFF •{' '}
                            {formatCurrency(effectiveMonthly)}/MO)
                          </span>
                        </>
                      ) : (
                        <span className="opacity-75">BILLED MONTHLY • CANCEL ANYTIME</span>
                      )}
                    </div>

                    <p
                      className={`mt-3 text-sm ${
                        tier.featured ? 'text-[#D6D6D2]' : 'text-[#292929]'
                      }`}
                    >
                      {tier.description}
                    </p>

                    <ul className="mt-6 space-y-2.5 border-t-2 border-current/20 pt-5">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2 text-sm font-medium">
                          <Check
                            className={`mt-0.5 h-4 w-4 shrink-0 stroke-[3] ${
                              tier.featured ? 'text-[#B6FF00]' : 'text-[#050505]'
                            }`}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setPlanErrors({})
                      setReservedPass(null)
                      setSelectedPlan({ ...tier, price })
                    }}
                    className={`brute-angle-both mt-8 flex w-full items-center justify-center gap-2 py-3.5 font-condensed text-sm font-bold uppercase tracking-wider ${
                      tier.featured
                        ? 'bg-[#B6FF00] text-[#050505] hover:bg-[#FFFFFF]'
                        : 'bg-[#050505] text-[#FFFFFF] hover:bg-[#B6FF00] hover:text-[#050505]'
                    }`}
                  >
                    {tier.featured && (
                      <span
                        aria-hidden="true"
                        className="brute-gleam-pingpong brute-gleam-pingpong--light"
                      />
                    )}
                    <span className="relative z-10">SELECT {tier.name}</span>
                    <ArrowRight className="relative z-10 h-4 w-4" />
                  </button>
                </motion.div>
              )
            })}
          </div>
          )}
        </div>
      </section>

      {/* 3. FEATURE COMPARISON MATRIX & FAQ */}
      <section className="border-b-4 border-[#050505] bg-concrete-alt py-12 text-[#050505] lg:py-16">
        <div className="w-full space-y-12 px-4 sm:px-6 lg:space-y-14 lg:px-8">
          <BruteReveal>
            <h2 className="mb-5 font-display text-3xl uppercase sm:text-4xl lg:text-5xl">PLAN COMPARISON</h2>
            <div className="w-full min-w-0 overflow-x-auto border-4 border-[#050505] bg-[#FFFFFF] shadow-[6px_6px_0_#050505]">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b-4 border-[#050505] bg-[#050505] text-[#FFFFFF]">
                    <th className="px-5 py-3.5 font-condensed text-xs font-bold uppercase tracking-wider">
                      FEATURE
                    </th>
                    <th className="px-5 py-3.5 font-condensed text-xs font-bold uppercase tracking-wider">
                      IRON ACCESS
                    </th>
                    <th className="px-5 py-3.5 font-condensed text-xs font-bold uppercase tracking-wider text-[#B6FF00]">
                      APEX PRO
                    </th>
                    <th className="px-5 py-3.5 font-condensed text-xs font-bold uppercase tracking-wider">
                      FOUNDER ELITE
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-[#D6D6D2]">
                  {MEMBERSHIP_COMPARISON.map((row, idx) => (
                    <motion.tr
                      key={row.feature}
                      initial={{ opacity: 0, x: -12 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.3, delay: idx * 0.05, ease: EASE_INDUSTRIAL }}
                      className="border-l-4 border-l-transparent transition-colors hover:border-l-[#B6FF00] hover:bg-[#E7E7E4]"
                    >
                      <td className="px-5 py-3.5 font-bold">{row.feature}</td>
                      <td className="px-5 py-3.5 font-condensed text-xs font-bold uppercase">
                        {row.iron}
                      </td>
                      <td className="px-5 py-3.5 font-condensed text-xs font-bold uppercase bg-[#B6FF00]/20">
                        {row.apex}
                      </td>
                      <td className="px-5 py-3.5 font-condensed text-xs font-bold uppercase">
                        {row.founder}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </BruteReveal>

          {/* FAQs */}
          <BruteReveal>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-[#292929]">
                  FREQUENTLY ASKED QUESTIONS
                </div>
                <h2 className="font-display text-4xl uppercase leading-tight">FAQs</h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  setOpenFaqs(
                    openFaqs.length === MEMBERSHIP_FAQS.length
                      ? []
                      : MEMBERSHIP_FAQS.map((_, idx) => idx),
                  )
                }
                aria-expanded={openFaqs.length === MEMBERSHIP_FAQS.length}
                className="border-2 border-[#050505] bg-[#FFFFFF] px-3.5 py-1.5 font-condensed text-xs font-bold uppercase tracking-wider text-[#050505] shadow-[3px_3px_0_#050505] transition-colors hover:bg-[#B6FF00]"
              >
                {openFaqs.length === MEMBERSHIP_FAQS.length ? 'COLLAPSE ALL' : 'EXPAND ALL'}
              </button>
            </div>

            <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
              {MEMBERSHIP_FAQS.map((faq, idx) => {
                const isOpen = openFaqs.includes(idx)
                const panelId = `membership-faq-panel-${idx}`
                return (
                  <div
                    key={faq.q}
                    className={`border-4 border-[#050505] transition-shadow duration-200 ${
                      isOpen
                        ? 'bg-[#FFFFFF] shadow-[6px_6px_0_#B6FF00]'
                        : 'bg-[#FFFFFF] shadow-[4px_4px_0_#050505]'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleFaq(idx)}
                      className={`flex w-full items-center justify-between gap-3 px-5 py-4 text-left font-display text-xl uppercase transition-colors duration-200 ${
                        isOpen ? 'bg-[#B6FF00] text-[#050505]' : 'bg-[#FFFFFF] hover:bg-[#B6FF00]'
                      }`}
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 stroke-[2.5] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : 'rotate-0'
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.24, ease: EASE_INDUSTRIAL }}
                          className="overflow-hidden border-t-2 border-[#050505] bg-[#E7E7E4]"
                        >
                          <div className="px-5 py-4 text-sm leading-relaxed text-[#292929]">
                            {faq.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>
          </BruteReveal>
        </div>
      </section>

      {/* Plan Enrollment Modal */}
      <BruteModal
        isOpen={Boolean(selectedPlan)}
        title={
          reservedPass
            ? `PASS RESERVED: ${reservedPass.planName}`
            : selectedPlan
              ? `ENROLL: ${selectedPlan.name}`
              : ''
        }
        subtitle={
          selectedPlan
            ? `${formatCurrency(selectedPlan.price)} / ${billing === 'annual' ? 'YEAR' : 'MONTH'} (${billing.toUpperCase()})`
            : ''
        }
        onClose={() => {
          setPlanErrors({})
          setReservedPass(null)
          setSelectedPlan(null)
        }}
      >
        {selectedPlan && reservedPass ? (
          <div className="space-y-4">
            <BookingConfirmationTicket
              badge="MEMBERSHIP PASS RESERVED"
              title={`Welcome to BRUTE|FIT, ${reservedPass.name}`}
              message={`Our club desk will call ${reservedPass.phone} shortly and email your onboarding pass to ${reservedPass.email}.`}
              details={[
                { label: 'SELECTED PLAN', value: reservedPass.planName },
                { label: 'LOCKED RATE', value: reservedPass.priceLabel, highlight: true },
              ]}
            />

            <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
              <BruteButton
                variant="outlineDark"
                size="sm"
                onClick={() => {
                  setReservedPass(null)
                  setSelectedPlan(null)
                }}
              >
                DONE
              </BruteButton>
              <BruteButton
                to="/contact"
                variant="lime"
                size="sm"
                angled
                onClick={() => {
                  setReservedPass(null)
                  setSelectedPlan(null)
                }}
              >
                <span>VISIT CLUB DESK</span>
                <ArrowRight className="h-4 w-4 stroke-[2.5]" />
              </BruteButton>
            </div>
          </div>
        ) : (
          selectedPlan && (
            <form onSubmit={handlePlanSubmit} noValidate className="space-y-4">
              <p className="text-sm text-[#292929]">
                Submit your details below to lock in your <strong>{selectedPlan.name}</strong> membership rate and get instant floor onboarding from our club desk.
              </p>
            <BruteInput
              id="plan-member-name"
              label="Full Name"
              hint="Letters & spaces only (min 2 characters)"
              error={planErrors.name}
              value={planForm.name}
              onChange={(e) => {
                setPlanForm((prev) => ({ ...prev, name: e.target.value }))
                if (planErrors.name) setPlanErrors((prev) => ({ ...prev, name: '' }))
              }}
              placeholder="Rohan Verma"
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <BruteInput
                id="plan-member-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                prefix="+91"
                label="Phone Number"
                hint="Enter 10-digit mobile number"
                error={planErrors.phone}
                value={planForm.phone}
                onChange={(e) => {
                  setPlanForm((prev) => ({ ...prev, phone: sanitizeTenDigitPhone(e.target.value) }))
                  if (planErrors.phone) setPlanErrors((prev) => ({ ...prev, phone: '' }))
                }}
                placeholder="9876543210"
              />
              <BruteInput
                id="plan-member-email"
                type="email"
                label="Email Address"
                hint="Format: you@domain.com"
                error={planErrors.email}
                value={planForm.email}
                onChange={(e) => {
                  setPlanForm((prev) => ({ ...prev, email: e.target.value }))
                  if (planErrors.email) setPlanErrors((prev) => ({ ...prev, email: '' }))
                }}
                placeholder="rohan@example.com"
              />
            </div>
              <div className="flex justify-end gap-3 border-t-2 border-[#050505] pt-4">
                <BruteButton
                  variant="outlineDark"
                  onClick={() => {
                    setReservedPass(null)
                    setSelectedPlan(null)
                  }}
                >
                  CANCEL
                </BruteButton>
                <BruteButton type="submit" variant="lime" angled>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>RESERVE PASS</span>
                </BruteButton>
              </div>
            </form>
          )
        )}
      </BruteModal>
    </div>
  )
}
