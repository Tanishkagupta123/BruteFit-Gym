import { motion } from 'framer-motion'
import { Check, CheckCircle2, Plus, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import BruteButton from '../../components/common/BruteButton'
import BruteModal from '../../components/common/BruteModal'
import StatusBadge from '../../components/common/StatusBadge'
import BruteInput from '../../components/forms/BruteInput'
import BruteSelect from '../../components/forms/BruteSelect'
import BruteTable from '../../components/tables/BruteTable'
import {
  INITIAL_GYM_PAYMENTS,
  INITIAL_GYM_SUBSCRIPTIONS,
} from '../../data/adminPortalData'
import { CUSTOMER_PLANS_CATALOG } from '../../data/customerPortalData'
import { useAppContext } from '../../hooks/useAppContext'
import { formatCurrency } from '../../utils/formatters'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'

export function GymAdminPlansPage() {
  const { pushToast } = useAppContext()
  const [plans, setPlans] = useState(CUSTOMER_PLANS_CATALOG)
  const [modalOpen, setModalOpen] = useState(false)
  const [planName, setPlanName] = useState('')
  const [monthlyPrice, setMonthlyPrice] = useState('4999')

  const handleCreatePlan = (e) => {
    e.preventDefault()
    const monthly = Number(monthlyPrice) || 4999
    setPlans((prev) => [
      ...prev,
      {
        id: `plan-${Date.now()}`,
        name: planName.trim().toUpperCase(),
        tagline: 'Custom gym floor membership tier',
        monthlyPrice: monthly,
        quarterlyPrice: Math.round(monthly * 2.75),
        yearlyPrice: Math.round(monthly * 10),
        badge: 'CUSTOM',
        features: ['Full Floor & Locker Access', 'App QR Entry', 'Coach Assessment Included'],
      },
    ])
    pushToast(`MEMBERSHIP PLAN CREATED — ${planName.trim().toUpperCase()}`)
    setModalOpen(false)
    setPlanName('')
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_INDUSTRIAL }}
        className="flex flex-wrap items-center justify-between gap-4 border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]"
      >
        <div>
          <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
            CLUB PRICING &amp; TIERS
          </div>
          <h1 className="mt-1 font-display text-4xl uppercase leading-none">
            MEMBERSHIP PLANS ({plans.length})
          </h1>
        </div>
        <BruteButton variant="lime" angled onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>ADD NEW PLAN</span>
        </BruteButton>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {plans.map((plan, idx) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: idx * 0.08, ease: EASE_INDUSTRIAL }}
            whileHover={{ x: -3, y: -5 }}
            className="flex flex-col justify-between border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[5px_5px_0_#050505] transition-shadow duration-200 hover:shadow-[8px_8px_0_#B6FF00]"
          >
            <div>
              <span className="border-2 border-[#050505] bg-[#B6FF00] px-2.5 py-0.5 font-condensed text-[11px] font-bold uppercase">
                {plan.badge}
              </span>
              <h2 className="mt-3 font-display text-4xl uppercase">{plan.name}</h2>
              <div className="mt-3 font-display text-4xl text-[#050505]">
                {formatCurrency(plan.monthlyPrice)}
                <span className="ml-1 font-condensed text-sm font-bold text-[#292929]">/MO</span>
              </div>
              <ul className="mt-4 space-y-2 border-t-2 border-[#D6D6D2] pt-3 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="h-4 w-4 stroke-[3] text-[#050505]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex gap-2 pt-3">
              <BruteButton
                size="sm"
                variant="black"
                className="flex-1"
                onClick={() => pushToast(`UPDATED ${plan.name} PRICING SYNCED`)}
              >
                EDIT TIER
              </BruteButton>
            </div>
          </motion.div>
        ))}
      </div>

      <BruteModal isOpen={modalOpen} title="ADD MEMBERSHIP PLAN" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleCreatePlan} className="space-y-4">
          <BruteInput
            id="ga-plan-name"
            label="Plan Name"
            required
            value={planName}
            onChange={(e) => setPlanName(e.target.value)}
            placeholder="FOUNDERS PRO"
          />
          <BruteInput
            id="ga-plan-price"
            type="number"
            label="Monthly Price (INR)"
            required
            value={monthlyPrice}
            onChange={(e) => setMonthlyPrice(e.target.value)}
          />
          <div className="flex justify-end gap-3 border-t-2 border-[#050505] pt-3">
            <BruteButton variant="outlineDark" onClick={() => setModalOpen(false)}>
              CANCEL
            </BruteButton>
            <BruteButton type="submit" variant="lime">
              SAVE PLAN
            </BruteButton>
          </div>
        </form>
      </BruteModal>
    </div>
  )
}

export function GymAdminSubscriptionsPage() {
  const { pushToast } = useAppContext()
  const [subs, setSubs] = useState(INITIAL_GYM_SUBSCRIPTIONS)

  const handleExtend = (id) => {
    setSubs((prev) => prev.map((s) => (s.id === id ? { ...s, status: 'ACTIVE' } : s)))
    pushToast(`SUBSCRIPTION ${id} EXTENDED BY 30 DAYS`)
  }

  const columns = [
    { key: 'id', header: 'SUB ID', render: (r) => <span className="font-condensed font-bold">{r.id}</span> },
    { key: 'memberName', header: 'MEMBER', render: (r) => <span className="font-bold uppercase">{r.memberName}</span> },
    { key: 'plan', header: 'PLAN', render: (r) => <span className="font-condensed font-bold">{r.plan}</span> },
    { key: 'cycle', header: 'BILLING' },
    { key: 'expiry', header: 'EXPIRY DATE' },
    { key: 'status', header: 'STATUS', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'action',
      header: 'MANAGE',
      render: (r) => (
        <button
          type="button"
          onClick={() => handleExtend(r.id)}
          className="inline-flex items-center gap-1 border-2 border-[#050505] bg-[#B6FF00] px-2.5 py-1 font-condensed text-xs font-bold uppercase hover:bg-[#050505] hover:text-[#B6FF00]"
        >
          <RefreshCw className="h-3 w-3" />
          <span>EXTEND</span>
        </button>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_INDUSTRIAL }}
        className="border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]"
      >
        <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
          RENEWALS &amp; EXPIRATIONS
        </div>
        <h1 className="mt-1 font-display text-4xl uppercase leading-none">
          CLUB SUBSCRIPTIONS
        </h1>
      </motion.div>

      <BruteTable
        columns={columns}
        rows={subs}
        searchPlaceholder="Search subscriptions..."
        searchKeys={['id', 'memberName', 'plan']}
        filterOptions={['ACTIVE', 'TRIAL', 'EXPIRED']}
        filterKey="status"
      />
    </div>
  )
}

export function GymAdminPaymentsPage() {
  const { pushToast } = useAppContext()
  const [payments, setPayments] = useState(INITIAL_GYM_PAYMENTS)
  const [recordOpen, setRecordOpen] = useState(false)
  const [payer, setPayer] = useState('')
  const [amount, setAmount] = useState('3999')
  const [method, setMethod] = useState('UPI • Front Desk')

  const handleRecord = (e) => {
    e.preventDefault()
    const created = {
      id: `TXN-${5105 + payments.length}`,
      member: payer.trim(),
      plan: 'WALK-IN RENEWAL',
      method,
      date: new Date().toISOString().slice(0, 10),
      amount: Number(amount) || 3999,
      status: 'PAID',
    }
    setPayments((prev) => [created, ...prev])
    pushToast(`PAYMENT RECORDED — ${created.id}`)
    setRecordOpen(false)
    setPayer('')
  }

  const columns = [
    { key: 'id', header: 'TXN ID', render: (r) => <span className="font-condensed font-bold">{r.id}</span> },
    { key: 'member', header: 'MEMBER', render: (r) => <span className="font-bold uppercase">{r.member}</span> },
    { key: 'plan', header: 'DESCRIPTION' },
    { key: 'method', header: 'METHOD' },
    { key: 'amount', header: 'AMOUNT', render: (r) => <span className="font-display text-xl">{formatCurrency(r.amount)}</span> },
    { key: 'status', header: 'STATUS', render: (r) => <StatusBadge status={r.status} /> },
  ]

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_INDUSTRIAL }}
        className="flex flex-wrap items-center justify-between gap-4 border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]"
      >
        <div>
          <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
            REVENUE LEDGER &amp; RAZORPAY SETTLEMENTS
          </div>
          <h1 className="mt-1 font-display text-4xl uppercase leading-none">GYM PAYMENTS</h1>
        </div>
        <BruteButton variant="lime" angled onClick={() => setRecordOpen(true)}>
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>RECORD OFFLINE PAYMENT</span>
        </BruteButton>
      </motion.div>

      <BruteTable
        columns={columns}
        rows={payments}
        searchPlaceholder="Search transactions..."
        searchKeys={['id', 'member', 'plan', 'method']}
        filterOptions={['PAID', 'PENDING']}
        filterKey="status"
      />

      <BruteModal isOpen={recordOpen} title="LOG MANUAL PAYMENT" onClose={() => setRecordOpen(false)}>
        <form onSubmit={handleRecord} className="space-y-4">
          <BruteInput
            id="ga-pay-member"
            label="Member Name"
            required
            value={payer}
            onChange={(e) => setPayer(e.target.value)}
            placeholder="Aarav Sharma"
          />
          <BruteInput
            id="ga-pay-amt"
            type="number"
            label="Amount (INR)"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <BruteSelect
            id="ga-pay-method"
            label="Payment Mode"
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            options={['UPI • Front Desk', 'Cash • Front Desk', 'Card POS • Swipe']}
          />
          <div className="flex justify-end gap-3 border-t-2 border-[#050505] pt-3">
            <BruteButton variant="outlineDark" onClick={() => setRecordOpen(false)}>
              CANCEL
            </BruteButton>
            <BruteButton type="submit" variant="lime">
              RECORD RECEIPT
            </BruteButton>
          </div>
        </form>
      </BruteModal>
    </div>
  )
}

export function GymAdminEnquiriesPage() {
  const { pushToast, gymEnquiries, approveGymEnquiry } = useAppContext()

  const handleConvert = (id) => {
    approveGymEnquiry(id)
    pushToast(`LEAD ${id} CONVERTED TO CLUB TRIAL`)
  }

  const columns = [
    { key: 'id', header: 'ID', render: (r) => <span className="font-condensed font-bold">{r.id}</span> },
    {
      key: 'name',
      header: 'LEAD NAME',
      render: (r) => (
        <div>
          <div className="font-bold uppercase">{r.name}</div>
          <div className="text-xs text-[#292929]">{r.phone}</div>
        </div>
      ),
    },
    { key: 'interest', header: 'INTERESTED IN' },
    { key: 'source', header: 'SOURCE' },
    { key: 'date', header: 'RECEIVED' },
    { key: 'status', header: 'STATUS', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'action',
      header: 'CONVERT',
      render: (r) => (
        <button
          type="button"
          onClick={() => handleConvert(r.id)}
          className="inline-flex items-center gap-1 border-2 border-[#050505] bg-[#B6FF00] px-2.5 py-1 font-condensed text-xs font-bold uppercase hover:bg-[#050505] hover:text-[#B6FF00]"
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>APPROVE</span>
        </button>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_INDUSTRIAL }}
        className="border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]"
      >
        <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
          WEBSITE FORMS &amp; WALK-IN PROSPECTS
        </div>
        <h1 className="mt-1 font-display text-4xl uppercase leading-none">
          ENQUIRIES &amp; LEADS
        </h1>
      </motion.div>

      <BruteTable
        columns={columns}
        rows={gymEnquiries}
        searchPlaceholder="Search enquiries..."
        searchKeys={['id', 'name', 'interest', 'source']}
        filterOptions={['PENDING', 'APPROVED', 'ACTIVE']}
        filterKey="status"
      />
    </div>
  )
}
