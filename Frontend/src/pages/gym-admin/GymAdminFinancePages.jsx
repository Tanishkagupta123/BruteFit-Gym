import { motion } from 'framer-motion'
import { Check, CheckCircle2, Eye, Plus, RefreshCw, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import BruteButton from '../../components/common/BruteButton'
import BruteModal from '../../components/common/BruteModal'
import StatusBadge from '../../components/common/StatusBadge'
import BruteInput from '../../components/forms/BruteInput'
import BruteSelect from '../../components/forms/BruteSelect'
import BruteTable from '../../components/tables/BruteTable'
import { MEMBERSHIP_TIERS } from '../../data/publicPagesData'
import { useAppContext } from '../../hooks/useAppContext'
import apiClient from '../../services/apiClient'
import { formatCurrency } from '../../utils/formatters'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'

const EMPTY_PLAN_FORM = {
  name: '',
  monthlyPrice: '4999',
  yearlyPrice: '49990',
  badge: 'CUSTOM',
  description: '',
  features: '',
}

export function GymAdminPlansPage() {
  const { pushToast, requestConfirm } = useAppContext()
  const [plans, setPlans] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(EMPTY_PLAN_FORM)

  useEffect(() => {
    apiClient.get('/admin/plans/').then(async ({ data }) => {
      const rows = data.length ? data : await Promise.all(MEMBERSHIP_TIERS.map((plan) => apiClient.post('/admin/plans/', {
        name: plan.name, monthly_price: plan.monthly, yearly_price: plan.annual,
        description: plan.description, badge: plan.badge, features: plan.features,
        featured: plan.featured, active: true,
      }).then((response) => response.data)))
      setPlans(rows.map((p) => ({ ...p, monthlyPrice: Number(p.monthly_price), features: p.features || [] })))
    }).catch(() => pushToast('COULD NOT LOAD PLANS — CHECK API CONNECTION', 'dark'))
  }, [pushToast])

  const openAdd = () => {
    setEditTarget(null)
    setForm(EMPTY_PLAN_FORM)
    setModalOpen(true)
  }

  const openEdit = (plan) => {
    setEditTarget(plan)
    setForm({
      name: plan.name || '',
      monthlyPrice: String(plan.monthly_price ?? ''),
      yearlyPrice: String(plan.yearly_price ?? ''),
      badge: plan.badge || '',
      description: plan.description || '',
      features: Array.isArray(plan.features) ? plan.features.join(', ') : '',
    })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    const monthly = Number(form.monthlyPrice) || 0
    const yearly = Number(form.yearlyPrice) || Math.round(monthly * 10)
    if (monthly <= 0) {
      pushToast('MONTHLY PRICE MUST BE GREATER THAN ZERO', 'dark')
      return
    }
    setSaving(true)
    const payload = {
      name: form.name.trim().toUpperCase(),
      monthly_price: monthly,
      quarterly_price: Math.round(monthly * 2.75),
      yearly_price: yearly,
      description: form.description.trim(),
      badge: form.badge.trim().toUpperCase() || 'CUSTOM',
      features: form.features.split(',').map((item) => item.trim()).filter(Boolean),
    }
    try {
      if (editTarget) {
        const { data } = await apiClient.patch(`/admin/plans/${editTarget.id}/`, payload)
        setPlans((prev) => prev.map((item) => (item.id === editTarget.id
          ? { ...data, monthlyPrice: Number(data.monthly_price), features: data.features || [] }
          : item)))
        pushToast(`PLAN UPDATED: ${data.name}`)
      } else {
        const { data } = await apiClient.post('/admin/plans/', payload)
        setPlans((prev) => [...prev, { ...data, monthlyPrice: Number(data.monthly_price), features: data.features || [] }])
        pushToast(`MEMBERSHIP PLAN CREATED: ${data.name}`)
      }
      setModalOpen(false)
      setEditTarget(null)
      setForm(EMPTY_PLAN_FORM)
    } catch (error) {
      pushToast(error.response?.data?.name?.[0] || 'PLAN COULD NOT BE SAVED', 'dark')
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (plan) => {
    try {
      const { data } = await apiClient.patch(`/admin/plans/${plan.id}/`, { active: !plan.active })
      setPlans((prev) => prev.map((item) => (item.id === plan.id ? { ...item, active: data.active } : item)))
      pushToast(`${data.name} ${data.active ? 'ACTIVATED' : 'PAUSED'}`)
    } catch {
      pushToast('PLAN STATUS COULD NOT BE SAVED', 'dark')
    }
  }

  const removePlan = async (plan) => {
    if (!(await requestConfirm({ title: 'Delete this plan?', message: `Delete plan ${plan.name}? Members on it will be unassigned.` }))) return
    try {
      await apiClient.delete(`/admin/plans/${plan.id}/`)
      setPlans((prev) => prev.filter((item) => item.id !== plan.id))
      pushToast('MEMBERSHIP PLAN DELETED', 'dark')
    } catch {
      pushToast('PLAN COULD NOT BE DELETED — IT MAY BE IN USE', 'dark')
    }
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
        <BruteButton variant="lime" angled onClick={openAdd}>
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

            <div className="mt-5 flex items-center gap-2 pt-3">
              <BruteButton
                size="sm"
                variant="black"
                className="flex-1"
                onClick={() => toggleActive(plan)}
              >
                {plan.active ? 'PAUSE TIER' : 'ACTIVATE TIER'}
              </BruteButton>
              <BruteButton size="sm" variant="outlineDark" onClick={() => openEdit(plan)}>
                EDIT
              </BruteButton>
              <button
                type="button"
                onClick={() => removePlan(plan)}
                className="border-2 border-[#050505] bg-[#FFFFFF] p-1.5 hover:bg-[#B6FF00]"
                aria-label={`Delete ${plan.name}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      <BruteModal
        isOpen={modalOpen}
        title={editTarget ? `EDIT PLAN: ${editTarget.name}` : 'ADD MEMBERSHIP PLAN'}
        subtitle="SYNCED TO PUBLIC MEMBERSHIP PAGE"
        onClose={() => { setModalOpen(false); setEditTarget(null) }}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <BruteInput
            id="ga-plan-name"
            label="Plan Name"
            required
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="FOUNDERS PRO"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <BruteInput
              id="ga-plan-price"
              type="number"
              label="Monthly Price (INR)"
              required
              value={form.monthlyPrice}
              onChange={(e) => setForm((prev) => ({ ...prev, monthlyPrice: e.target.value }))}
            />
            <BruteInput
              id="ga-plan-yearly"
              type="number"
              label="Yearly Price (INR)"
              value={form.yearlyPrice}
              onChange={(e) => setForm((prev) => ({ ...prev, yearlyPrice: e.target.value }))}
            />
          </div>
          <BruteInput
            id="ga-plan-badge"
            label="Badge Label"
            value={form.badge}
            onChange={(e) => setForm((prev) => ({ ...prev, badge: e.target.value }))}
            placeholder="MOST POPULAR"
          />
          <BruteInput
            id="ga-plan-description"
            label="Short Description"
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
          />
          <BruteInput
            id="ga-plan-features"
            label="Features (comma separated)"
            value={form.features}
            onChange={(e) => setForm((prev) => ({ ...prev, features: e.target.value }))}
            placeholder="Full floor access, App QR entry, Coach assessment"
          />
          <div className="flex justify-end gap-3 border-t-2 border-[#050505] pt-3">
            <BruteButton variant="outlineDark" onClick={() => { setModalOpen(false); setEditTarget(null) }}>
              CANCEL
            </BruteButton>
            <BruteButton type="submit" variant="lime" disabled={saving}>
              {saving ? 'SAVING…' : editTarget ? 'SAVE PLAN' : 'CREATE PLAN'}
            </BruteButton>
          </div>
        </form>
      </BruteModal>
    </div>
  )
}

export function GymAdminSubscriptionsPage() {
  const { pushToast } = useAppContext()
  const [subs, setSubs] = useState([])

  useEffect(() => {
    apiClient.get('/admin/subscriptions/').then(({ data }) => setSubs(data.map((s) => ({
      ...s, id: `SUB-${s.id}`, memberName: s.member_name, plan: s.plan_name,
      expiry: s.end_date || '—', cycle: s.billing_cycle,
    })))).catch(() => pushToast('COULD NOT LOAD SUBSCRIPTIONS', 'dark'))
  }, [pushToast])

  const handleExtend = async (id) => {
    const sub = subs.find((item) => item.id === id)
    const expiry = new Date(`${sub?.end_date || new Date().toISOString().slice(0, 10)}T00:00:00`)
    expiry.setDate(expiry.getDate() + 30)
    try {
      const { data } = await apiClient.patch(`/admin/subscriptions/${String(id).replace('SUB-', '')}/`, {
        status: 'ACTIVE', end_date: expiry.toISOString().slice(0, 10),
      })
      setSubs((prev) => prev.map((item) => item.id === id ? { ...item, status: data.status, expiry: data.end_date } : item))
      pushToast(`SUBSCRIPTION ${id} EXTENDED BY 30 DAYS`)
    } catch {
      pushToast('SUBSCRIPTION COULD NOT BE UPDATED', 'dark')
    }
  }

  const columns = [
    { key: 'id', header: 'SUB ID', render: (r) => <span className="font-condensed font-bold">{r.id}</span> },
    { key: 'memberName', header: 'MEMBER', render: (r) => <span className="font-bold uppercase">{r.memberName}</span> },
    { key: 'plan', header: 'PLAN', render: (r) => <span className="font-condensed font-bold">{r.plan}</span> },
    { key: 'cycle', header: 'BILLING' },
    { key: 'expiry', header: 'EXPIRY DATE' },
    {
      key: 'status',
      header: 'STATUS',
      render: (r) => r.status === 'REENQUIRY'
        ? (
            <button
              type="button"
              onClick={() => openConvert(r)}
              className="border-2 border-[#050505] bg-[#FACC15] px-2 py-1 font-condensed text-xs font-bold uppercase hover:bg-[#050505] hover:text-[#FACC15]"
            >
              ALREADY MEMBER
            </button>
          )
        : <StatusBadge status={r.status} />,
    },
    {
      key: 'action',
      header: 'MANAGE',
      render: (r) => (
        <button
          type="button"
          onClick={() => handleExtend(r.id)}
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap border-2 border-[#050505] bg-[#B6FF00] px-2.5 py-1 font-condensed text-xs font-bold uppercase hover:bg-[#050505] hover:text-[#B6FF00]"
        >
          <RefreshCw className="h-3 w-3 shrink-0" />
          <span className="whitespace-nowrap">EXTEND</span>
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
  const [payments, setPayments] = useState([])
  const [members, setMembers] = useState([])
  const [recordOpen, setRecordOpen] = useState(false)
  const [payer, setPayer] = useState('')
  const [amount, setAmount] = useState('3999')
  const [method, setMethod] = useState('UPI • Front Desk')

  useEffect(() => {
    Promise.all([apiClient.get('/admin/payments/'), apiClient.get('/admin/members/')])
      .then(([paymentsRes, membersRes]) => {
        setMembers(membersRes.data)
        setPayments(paymentsRes.data.map((p) => ({
          ...p, id: p.receipt_number, member: p.member_name,
          plan: p.subscription ? 'MEMBERSHIP PAYMENT' : 'OFFLINE PAYMENT',
          date: p.paid_at ? new Date(p.paid_at).toLocaleDateString() : new Date(p.created_at).toLocaleDateString(),
        })))
      }).catch(() => pushToast('COULD NOT LOAD PAYMENT LEDGER', 'dark'))
  }, [pushToast])

  const handleRecord = async (e) => {
    e.preventDefault()
    const member = members.find((item) => item.name.trim().toLowerCase() === payer.trim().toLowerCase())
    if (!member) {
      pushToast('ENTER AN EXISTING MEMBER NAME', 'dark')
      return
    }
    const receipt = `REC-BF-${Date.now()}`
    try {
      const { data } = await apiClient.post('/admin/payments/', {
        member: member.id, receipt_number: receipt, amount: Number(amount) || 3999,
        method, status: 'PAID', paid_at: new Date().toISOString(),
      })
      setPayments((prev) => [{ ...data, id: data.receipt_number, member: member.name, plan: 'OFFLINE PAYMENT', date: new Date().toLocaleDateString() }, ...prev])
      pushToast(`PAYMENT RECORDED ? ${receipt}`)
      setRecordOpen(false)
      setPayer('')
    } catch (error) {
      pushToast(error.response?.data?.receipt_number?.[0] || 'PAYMENT COULD NOT BE SAVED', 'dark')
    }
  }

  const columns = [
    { key: 'id', header: 'TXN ID', render: (r) => <span className="font-condensed font-bold">{r.id}</span> },
    { key: 'member', header: 'MEMBER', render: (r) => <span className="font-bold uppercase">{r.member}</span> },
    { key: 'plan', header: 'DESCRIPTION' },
    { key: 'method', header: 'METHOD' },
    { key: 'amount', header: 'AMOUNT', render: (r) => <span className="font-display text-xl">{formatCurrency(r.amount)}</span> },
    {
      key: 'status',
      header: 'STATUS',
      render: (r) => <StatusBadge status={r.status} />,
    },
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

function phoneKey(value) {
  const digits = String(value || '').replace(/\D/g, '')
  return digits.slice(-10)
}

export function GymAdminEnquiriesPage() {
  const {
    pushToast,
    notifications,
    markEnquiryNotificationsRead,
    gymEnquiries,
    convertGymEnquiry,
    deleteGymEnquiry,
    requestConfirm,
  } = useAppContext()
  const [convertTarget, setConvertTarget] = useState(null)
  const [inspectEnquiry, setInspectEnquiry] = useState(null)
  const [convertedMember, setConvertedMember] = useState(null)
  const [alreadyRegistered, setAlreadyRegistered] = useState(false)
  const [reenquiryLead, setReenquiryLead] = useState(null)
  const [members, setMembers] = useState([])
  const [plans, setPlans] = useState([])
  const [coaches, setCoaches] = useState([])
  const [saving, setSaving] = useState(false)
  const [convertForm, setConvertForm] = useState({
    planId: '',
    coachId: '',
    status: 'TRIAL',
    expiry: '',
  })

  useEffect(() => {
    markEnquiryNotificationsRead()
  }, [notifications, markEnquiryNotificationsRead])

  useEffect(() => {
    Promise.all([apiClient.get('/admin/plans/'), apiClient.get('/admin/trainers/'), apiClient.get('/admin/members/')])
      .then(([plansRes, coachesRes, membersRes]) => {
        setPlans(plansRes.data)
        setCoaches(coachesRes.data)
        setMembers(Array.isArray(membersRes.data) ? membersRes.data : [])
      })
      .catch(() => pushToast('COULD NOT LOAD PLANS, COACHES OR MEMBERS', 'dark'))
  }, [pushToast])

  const openConvert = async (enquiry) => {
    setConvertTarget(enquiry)
    setReenquiryLead(enquiry.status === 'REENQUIRY' ? enquiry : null)
    setAlreadyRegistered(false)
    setConvertedMember(null)

    let liveMembers = members
    try {
      const { data } = await apiClient.get('/admin/members/')
      liveMembers = Array.isArray(data) ? data : []
      setMembers(liveMembers)
    } catch {
      pushToast('COULD NOT REFRESH MEMBER RECORDS', 'dark')
    }

    const key = phoneKey(enquiry.phone)
    const existing = key.length === 10
      ? liveMembers.find((member) => phoneKey(member.phone) === key)
      : null

    if (existing) {
      setAlreadyRegistered(true)
      setConvertedMember({
        name: existing.name,
        member_code: existing.member_code,
        plan_name: existing.plan_name || '',
        coach_name: existing.coach_name || '',
        expiry_date: existing.expiry_date || '',
        status: existing.status,
      })
      return
    }

    const expiry = new Date()
    expiry.setDate(expiry.getDate() + 7)
    setConvertForm({
      planId: plans.length ? String(plans[0].id) : '',
      coachId: coaches.length ? String(coaches[0].id) : '',
      status: 'TRIAL',
      expiry: expiry.toISOString().slice(0, 10),
    })
  }

  const handleConvert = async (e) => {
    e.preventDefault()
    if (!convertTarget) return
    setSaving(true)
    try {
      const data = await convertGymEnquiry(convertTarget.id, {
        plan: convertForm.planId ? Number(convertForm.planId) : null,
        coach: convertForm.coachId ? Number(convertForm.coachId) : null,
        status: convertForm.status,
        expiry_date: convertForm.expiry || null,
      })
      setConvertedMember(data.member)
      setMembers((prev) => [...prev, data.member])
      pushToast(`LEAD CONVERTED — MEMBER ${data.member.member_code} CREATED`)
    } catch (error) {
      const detail = error.response?.data
      if (detail?.existing_member) {
        setAlreadyRegistered(true)
        setConvertedMember({
          name: detail.existing_member.name,
          member_code: detail.existing_member.member_code,
          plan_name: detail.existing_member.plan_name || '',
          coach_name: detail.existing_member.coach_name || '',
          expiry_date: detail.existing_member.expiry_date || '',
          status: detail.existing_member.status,
        })
        setMembers((prev) => {
          const index = prev.findIndex((member) => member.id === detail.existing_member.id)
          if (index === -1) return [detail.existing_member, ...prev]
          return prev.map((member) => member.id === detail.existing_member.id ? detail.existing_member : member)
        })
        pushToast('MEMBER ALREADY EXISTS — EXISTING RECORD SHOWN', 'dark')
        return
      }
      const firstDetail = detail && typeof detail === 'object' ? Object.values(detail)[0] : undefined
      const message = (typeof detail === 'string' && detail)
        || (typeof firstDetail === 'string' && firstDetail)
        || (Array.isArray(firstDetail) && firstDetail[0])
        || 'LEAD COULD NOT BE CONVERTED'
      pushToast(message, 'dark')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (enquiry) => {
    if (!(await requestConfirm({ title: 'Delete this enquiry?', message: `Delete enquiry from ${enquiry.name}? This cannot be undone.` }))) return
    try {
      await deleteGymEnquiry(enquiry.id)
      pushToast('ENQUIRY DELETED', 'dark')
    } catch (error) {
      pushToast(error.response?.data?.detail || 'ENQUIRY COULD NOT BE DELETED', 'dark')
    }
  }

  const displayEnquiries = gymEnquiries.map((enquiry, index) => ({
    ...enquiry,
    displayId: `ENQ-${String(gymEnquiries.length - index).padStart(3, '0')}`,
  }))

  const columns = [
    {
      key: 'id',
      header: 'ID',
      render: (r) => <span className="font-condensed font-bold">{r.displayId}</span>,
    },
    {
      key: 'name',
      header: 'LEAD NAME',
      render: (r) => (
        <div>
          <div className="font-bold uppercase">{r.name}</div>
          <div className="text-xs text-[#292929]">{r.phone}</div>
          {r.email && <div className="text-xs text-[#525252]">{r.email}</div>}
        </div>
      ),
    },
    {
      key: 'interest',
      header: 'INTERESTED IN',
      render: (r) => (
        <div>
          <div>{r.interest}</div>
          {r.notes && <div className="mt-0.5 text-xs text-[#525252]">Note: {r.notes}</div>}
        </div>
      ),
    },
    {
      key: 'source',
      header: 'SOURCE & DEVICE',
      render: (r) => (
        <div>
          <div className="font-semibold">{r.source}</div>
          {r.device_summary && (
            <div className="text-xs text-[#525252]">{r.device_summary}</div>
          )}
          {r.journey_summary && (
            <div className="mt-0.5 text-[11px] font-semibold text-[#050505]">
              {r.journey_summary}
            </div>
          )}
        </div>
      ),
    },
    { key: 'date', header: 'RECEIVED' },
    {
      key: 'status',
      header: 'STATUS',
      render: (r) => r.status === 'REENQUIRY'
        ? (
            <button
              type="button"
              onClick={() => openConvert(r)}
              title="Open existing member record and latest enquiry"
              aria-label={`View existing member and re-enquiry from ${r.name}`}
              className="inline-flex whitespace-nowrap border-2 border-[#050505] bg-[#FACC15] px-2 py-1 font-condensed text-[11px] font-bold uppercase transition-colors hover:bg-[#050505] hover:text-[#FACC15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#050505]"
            >
              REENQUIRY
            </button>
          )
        : <StatusBadge status={r.status} />,
    },
    {
      key: 'action',
      header: 'MANAGE',
      render: (r) => (
        <div className="flex flex-nowrap items-center gap-2">
          <button
            type="button"
            onClick={() => setInspectEnquiry(r)}
            className="shrink-0 border-2 border-[#050505] bg-[#FFFFFF] p-1.5 hover:bg-[#B6FF00]"
            aria-label={`View details for ${r.name}`}
            title="View full enquiry details"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
          {r.status !== 'REENQUIRY' && (
            <button
              type="button"
              onClick={() => openConvert(r)}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap border-2 border-[#050505] bg-[#B6FF00] px-2.5 py-1 font-condensed text-xs font-bold uppercase hover:bg-[#050505] hover:text-[#B6FF00]"
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span className="whitespace-nowrap">{r.status === 'APPROVED' ? 'VIEW MEMBER' : 'CONVERT'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => handleDelete(r)}
            className="shrink-0 border-2 border-[#050505] bg-[#FFFFFF] p-1.5 hover:bg-[#B6FF00]"
            aria-label={`Delete enquiry from ${r.name}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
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
        rows={displayEnquiries}
        searchPlaceholder="Search enquiries..."
        searchKeys={['displayId', 'id', 'name', 'interest', 'source']}
        filterOptions={['PENDING', 'REENQUIRY', 'APPROVED', 'CONTACTED', 'CLOSED']}
        filterKey="status"
      />

      <BruteModal
        isOpen={Boolean(inspectEnquiry)}
        title={inspectEnquiry ? `${inspectEnquiry.displayId} • ${inspectEnquiry.name}` : ''}
        subtitle={inspectEnquiry ? `${inspectEnquiry.source} • ${inspectEnquiry.date}` : ''}
        onClose={() => setInspectEnquiry(null)}
      >
        {inspectEnquiry && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between border-2 border-[#050505] bg-[#F3F4F2] px-3 py-2">
              <span className="font-condensed text-xs font-bold uppercase tracking-wider text-[#292929]">
                CURRENT STATUS
              </span>
              <StatusBadge status={inspectEnquiry.status} />
            </div>

            <div className="divide-y divide-[#D6D6D2] border-2 border-[#050505] bg-[#FFFFFF]">
              {[
                ['Lead Name', inspectEnquiry.name],
                ['Phone', inspectEnquiry.phone || '—'],
                ['Email', inspectEnquiry.email || '—'],
                ['Interested In', inspectEnquiry.interest || '—'],
                ['Notes / Message', inspectEnquiry.notes || '—'],
                ['Source', inspectEnquiry.source || '—'],
                ['Device & Browser', inspectEnquiry.device_summary || '—'],
                ['Pages Journey', inspectEnquiry.journey_summary || '—'],
                ['Received At', inspectEnquiry.date || '—'],
              ].map(([label, val]) => (
                <div key={label} className="flex items-start justify-between gap-4 px-3 py-2">
                  <span className="shrink-0 font-condensed text-xs font-bold uppercase tracking-wider text-[#525252]">
                    {label}
                  </span>
                  <span className="text-right font-medium text-[#050505] break-words">{val}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 border-t-2 border-[#050505] pt-3">
              <BruteButton variant="outlineDark" size="sm" onClick={() => setInspectEnquiry(null)}>
                CLOSE
              </BruteButton>
              {inspectEnquiry.status !== 'APPROVED' && (
                <BruteButton
                  variant="lime"
                  size="sm"
                  onClick={() => {
                    const target = inspectEnquiry
                    setInspectEnquiry(null)
                    openConvert(target)
                  }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{inspectEnquiry.status === 'REENQUIRY' ? 'VIEW MEMBER' : 'CONVERT LEAD'}</span>
                </BruteButton>
              )}
            </div>
          </div>
        )}
      </BruteModal>

      <BruteModal
        isOpen={Boolean(convertTarget)}
        title={
          convertTarget
            ? `${alreadyRegistered ? 'MEMBER' : 'CONVERT LEAD'}: ${alreadyRegistered && convertedMember?.name ? convertedMember.name : convertTarget.name}`
            : ''
        }
        subtitle={convertTarget ? `${convertTarget.phone} • ${convertTarget.interest}` : ''}
        onClose={() => { setConvertTarget(null); setAlreadyRegistered(false); setReenquiryLead(null) }}
      >
        {convertedMember ? (
          <div className="space-y-3 text-sm">
            <div className="border-2 border-[#050505] bg-[#B6FF00] px-3.5 py-2 font-condensed text-xs font-bold uppercase text-[#050505]">
              {alreadyRegistered ? 'MEMBER ALREADY REGISTERED' : 'MEMBER CREATED SUCCESSFULLY'}
            </div>
            {reenquiryLead && (
              <div className="space-y-2 border-2 border-[#050505] bg-[#FACC15]/20 p-3">
                <div className="font-condensed text-xs font-bold uppercase">LATEST RE-ENQUIRY DETAILS</div>
                <div className="flex justify-between border-b border-[#D6D6D2] pb-1.5">
                  <span className="font-bold">Submitted Name</span>
                  <span>{reenquiryLead.name}</span>
                </div>
                <div className="flex justify-between border-b border-[#D6D6D2] pb-1.5">
                  <span className="font-bold">Phone</span>
                  <span>{reenquiryLead.phone}</span>
                </div>
                <div className="flex justify-between border-b border-[#D6D6D2] pb-1.5">
                  <span className="font-bold">Email</span>
                  <span>{reenquiryLead.email || '—'}</span>
                </div>
                <div className="flex justify-between border-b border-[#D6D6D2] pb-1.5">
                  <span className="font-bold">Interest</span>
                  <span>{reenquiryLead.interest || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-bold">Received</span>
                  <span>{reenquiryLead.date || '—'}</span>
                </div>
              </div>
            )}
            <div className="flex justify-between border-b-2 border-[#D6D6D2] pb-2">
              <span className="font-bold">Name</span>
              <span>{convertedMember.name}</span>
            </div>
            <div className="flex justify-between border-b-2 border-[#D6D6D2] pb-2">
              <span className="font-bold">Member Code</span>
              <span>{convertedMember.member_code}</span>
            </div>
            <div className="flex justify-between border-b-2 border-[#D6D6D2] pb-2">
              <span className="font-bold">Plan</span>
              <span>{convertedMember.plan_name || 'UNASSIGNED'}</span>
            </div>
            <div className="flex justify-between border-b-2 border-[#D6D6D2] pb-2">
              <span className="font-bold">Coach</span>
              <span>{convertedMember.coach_name || 'UNASSIGNED'}</span>
            </div>
            <div className="flex justify-between border-b-2 border-[#D6D6D2] pb-2">
              <span className="font-bold">Expiry</span>
              <span>{convertedMember.expiry_date || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-bold">Status</span>
              <StatusBadge status={convertedMember.status} />
            </div>
            <div className="flex justify-end border-t-2 border-[#050505] pt-3">
              <BruteButton variant="lime" onClick={() => { setConvertedMember(null); setConvertTarget(null); setAlreadyRegistered(false); setReenquiryLead(null) }}>
                DONE
              </BruteButton>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConvert} className="space-y-4">
            <p className="border-2 border-[#050505] bg-[#E7E7E4] px-3 py-2 font-condensed text-xs font-bold uppercase text-[#050505]">
              THIS CREATES A REAL MEMBER RECORD, OPTIONAL SUBSCRIPTION, AND MARKS THE LEAD APPROVED.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <BruteSelect
                id="enq-convert-plan"
                label="Membership Plan"
                value={convertForm.planId}
                onChange={(e) => setConvertForm((prev) => ({ ...prev, planId: e.target.value }))}
                options={plans.map((plan) => ({ value: String(plan.id), label: plan.name }))}
              />
              <BruteSelect
                id="enq-convert-coach"
                label="Assigned Coach"
                value={convertForm.coachId}
                onChange={(e) => setConvertForm((prev) => ({ ...prev, coachId: e.target.value }))}
                options={coaches.map((coach) => ({ value: String(coach.id), label: coach.name }))}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <BruteSelect
                id="enq-convert-status"
                label="Member Status"
                value={convertForm.status}
                onChange={(e) => setConvertForm((prev) => ({ ...prev, status: e.target.value }))}
                options={['TRIAL', 'ACTIVE', 'INACTIVE']}
              />
              <BruteInput
                id="enq-convert-expiry"
                type="date"
                label="Expiry Date"
                value={convertForm.expiry}
                onChange={(e) => setConvertForm((prev) => ({ ...prev, expiry: e.target.value }))}
              />
            </div>
            <div className="flex justify-end gap-3 border-t-2 border-[#050505] pt-4">
              <BruteButton variant="outlineDark" onClick={() => setConvertTarget(null)}>
                CANCEL
              </BruteButton>
              <BruteButton type="submit" variant="lime" angled disabled={saving}>
                <CheckCircle2 className="h-4 w-4" />
                <span>{saving ? 'CONVERTING…' : 'CONVERT TO MEMBER'}</span>
              </BruteButton>
            </div>
          </form>
        )}
      </BruteModal>
    </div>
  )
}
