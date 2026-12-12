import { motion } from 'framer-motion'
import { Check, Save } from 'lucide-react'
import { useState } from 'react'
import BruteBarChart from '../../components/charts/BruteBarChart'
import BruteButton from '../../components/common/BruteButton'
import StatusBadge from '../../components/common/StatusBadge'
import BruteInput from '../../components/forms/BruteInput'
import BruteTable from '../../components/tables/BruteTable'
import { SAAS_PLATFORM_GROWTH } from '../../data/adminPortalData'
import { useAppContext } from '../../hooks/useAppContext'
import { formatCurrency } from '../../utils/formatters'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'
import { useEffect } from 'react'
import apiClient from '../../services/apiClient'

export function SuperAdminSubscriptionsPage() {
  const [gyms, setGyms] = useState([])
  useEffect(() => { apiClient.get('/platform/gyms/').then(({ data }) => setGyms(data.map((g) => ({ ...g, plan: g.plan_name || 'UNASSIGNED', mrr: Number(g.monthly_price || 0) })))).catch(() => {}) }, [])
  const columns = [
    { key: 'id', header: 'CLUB ID', render: (r) => <span className="font-condensed font-bold">{r.id}</span> },
    { key: 'name', header: 'GYM TENANT', render: (r) => <span className="font-bold uppercase">{r.name}</span> },
    { key: 'plan', header: 'SAAS PLAN' },
    { key: 'mrr', header: 'MONTHLY LICENSE', render: (r) => <span className="font-display text-xl">{formatCurrency(r.mrr)}</span> },
    { key: 'status', header: 'STATUS', render: (r) => <StatusBadge status={r.status} /> },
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
          B2B TENANT LICENSING
        </div>
        <h1 className="mt-1 font-display text-4xl uppercase leading-none">GYM SUBSCRIPTIONS</h1>
      </motion.div>

      <BruteTable
        columns={columns}
        rows={gyms}
        searchPlaceholder="Search club subscriptions..."
        searchKeys={['id', 'name', 'plan']}
        filterOptions={['ACTIVE', 'PENDING', 'TRIAL']}
        filterKey="status"
      />
    </div>
  )
}

export function SuperAdminPricingPage() {
  const { pushToast } = useAppContext()
  const [plans, setPlans] = useState([])
  const loadPlans = () => apiClient.get('/platform/plans/').then(({ data }) => setPlans(data.map((p) => ({ ...p, price: Number(p.monthly_price), membersCap: p.members_cap }))))
  useEffect(() => { loadPlans().catch(() => pushToast('COULD NOT LOAD PRICING PLANS', 'dark')) }, [pushToast])

  const toggleActive = (id) => {
    const plan = plans.find((p) => p.id === id)
    apiClient.patch(`/platform/plans/${id}/`, { active: !plan.active }).then(loadPlans).then(() => pushToast('SAAS PRICING TIER UPDATED')).catch(() => pushToast('PRICING UPDATE FAILED', 'dark'))
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_INDUSTRIAL }}
        className="border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]"
      >
        <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
          SAAS TENANT PRICING PLANS
        </div>
        <h1 className="mt-1 font-display text-4xl uppercase leading-none">SAAS PRICING PLANS</h1>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {plans.map((tier, idx) => (
          <motion.div
            key={tier.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: idx * 0.08, ease: EASE_INDUSTRIAL }}
            whileHover={{ x: -3, y: -5 }}
            className="flex flex-col justify-between border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[5px_5px_0_#050505] transition-shadow hover:shadow-[8px_8px_0_#B6FF00]"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="border-2 border-[#050505] bg-[#B6FF00] px-2.5 py-0.5 font-condensed text-[11px] font-bold uppercase">
                  {tier.badge}
                </span>
                <StatusBadge status={tier.active ? 'ACTIVE' : 'EXPIRED'} />
              </div>
              <h2 className="mt-3 font-display text-4xl uppercase">{tier.name}</h2>
              <div className="mt-3 font-display text-4xl">
                {formatCurrency(tier.price)}
                <span className="ml-1 font-condensed text-sm font-bold text-[#292929]">/MO</span>
              </div>
              <ul className="mt-4 space-y-2 border-t-2 border-[#D6D6D2] pt-3 text-sm">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 stroke-[3]" />
                  <span>{tier.membersCap}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 stroke-[3]" />
                  <span>{tier.branches}</span>
                </li>
              </ul>
            </div>

            <div className="mt-5 pt-2">
              <BruteButton
                size="sm"
                variant={tier.active ? 'black' : 'lime'}
                className="w-full"
                onClick={() => toggleActive(tier.id)}
              >
                {tier.active ? 'PAUSE TIER' : 'ACTIVATE TIER'}
              </BruteButton>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export function SuperAdminAnalyticsPage() {
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_INDUSTRIAL }}
        className="border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]"
      >
        <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
          CROSS-CLUB SAAS METRICS
        </div>
        <h1 className="mt-1 font-display text-4xl uppercase leading-none">PLATFORM ANALYTICS</h1>
      </motion.div>

      <BruteBarChart
        title="MONTHLY RECURRING REVENUE (₹ 10K SCALE)"
        subtitle="NETWORK-WIDE BILLING"
        data={SAAS_PLATFORM_GROWTH}
      />
    </div>
  )
}

export function SuperAdminSettingsPage() {
  const { pushToast } = useAppContext()
  const [platformName, setPlatformName] = useState('BRUTE|FIT SAAS OS')
  const [commission, setCommission] = useState('2.5')
  useEffect(() => { apiClient.get('/platform/settings/').then(({ data }) => { setPlatformName(data.brand_name); setCommission(data.platform_fee_percent) }).catch(() => {}) }, [])

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_INDUSTRIAL }}
        className="border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]"
      >
        <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
          GLOBAL SAAS CONFIGURATION
        </div>
        <h1 className="mt-1 font-display text-4xl uppercase leading-none">PLATFORM SETTINGS</h1>
      </motion.div>

      <motion.form
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08, ease: EASE_INDUSTRIAL }}
        onSubmit={(e) => {
          e.preventDefault()
          apiClient.patch('/platform/settings/', { brand_name: platformName, platform_fee_percent: commission }).then(() => pushToast('GLOBAL PLATFORM SETTINGS SAVED')).catch(() => pushToast('SETTINGS SAVE FAILED', 'dark'))
        }}
        className="space-y-4 border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]"
      >
        <BruteInput
          id="sa-set-name"
          label="Platform Brand Name"
          value={platformName}
          onChange={(e) => setPlatformName(e.target.value)}
        />
        <BruteInput
          id="sa-set-comm"
          type="number"
          step="0.1"
          label="Razorpay Platform Fee (%)"
          value={commission}
          onChange={(e) => setCommission(e.target.value)}
        />
        <BruteButton type="submit" variant="lime" size="lg" angled>
          <Save className="h-4 w-4 stroke-[2.5]" />
          <span>SAVE PLATFORM SETTINGS</span>
        </BruteButton>
      </motion.form>
    </div>
  )
}
