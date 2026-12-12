import { motion } from 'framer-motion'
import { CheckCircle2, PlusSquare, XCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BruteButton from '../../components/common/BruteButton'
import StatusBadge from '../../components/common/StatusBadge'
import BruteInput from '../../components/forms/BruteInput'
import BruteSelect from '../../components/forms/BruteSelect'
import BruteTable from '../../components/tables/BruteTable'
import { useAppContext } from '../../hooks/useAppContext'
import { formatCurrency } from '../../utils/formatters'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'
import apiClient from '../../services/apiClient'

export function SuperAdminGymsPage() {
  const { pushToast } = useAppContext()
  const [gyms, setGyms] = useState([])
  const loadGyms = () => apiClient.get('/platform/gyms/').then(({ data }) => setGyms(data.map((g) => ({ ...g, owner: g.owner_name, plan: g.plan_name || 'UNASSIGNED', members: g.member_count, mrr: Number(g.monthly_price || 0) }))))
  useEffect(() => { loadGyms().catch(() => pushToast('COULD NOT LOAD GYMS', 'dark')) }, [pushToast])

  const toggleGymStatus = (id) => {
    const gym = gyms.find((g) => g.id === id)
    const status = gym?.status === 'ACTIVE' ? 'EXPIRED' : 'ACTIVE'
    apiClient.patch(`/platform/gyms/${id}/`, { status }).then(loadGyms).then(() => pushToast('TENANT STATUS UPDATED')).catch(() => pushToast('TENANT UPDATE FAILED', 'dark'))
  }

  const columns = [
    { key: 'id', header: 'ID', render: (r) => <span className="font-condensed font-bold">GYM-{r.id}</span> },
    {
      key: 'name',
      header: 'CLUB / FRANCHISE',
      render: (r) => (
        <div>
          <div className="font-bold uppercase">{r.name}</div>
          <div className="text-xs text-[#292929]">
            {r.city} • Owner: {r.owner}
          </div>
        </div>
      ),
    },
    { key: 'plan', header: 'SAAS TIER', render: (r) => <span className="font-condensed font-bold">{r.plan}</span> },
    { key: 'members', header: 'MEMBERS' },
    { key: 'mrr', header: 'MRR', render: (r) => <span className="font-display text-xl">{formatCurrency(r.mrr)}</span> },
    { key: 'status', header: 'STATUS', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'action',
      header: 'ACCESS',
      render: (r) => (
        <button
          type="button"
          onClick={() => toggleGymStatus(r.id)}
          className="border-2 border-[#050505] bg-[#050505] px-2.5 py-1 font-condensed text-xs font-bold uppercase text-[#B6FF00] hover:bg-[#B6FF00] hover:text-[#050505]"
        >
          TOGGLE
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
        className="flex flex-wrap items-center justify-between gap-4 border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]"
      >
        <div>
          <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
            TENANT CLUB DIRECTORY
          </div>
          <h1 className="mt-1 font-display text-4xl uppercase leading-none">
            ALL REGISTERED GYMS ({gyms.length})
          </h1>
        </div>
        <BruteButton to="/super-admin/gyms/new" variant="lime" angled>
          <PlusSquare className="h-4 w-4" />
          <span>ADD NEW GYM</span>
        </BruteButton>
      </motion.div>

      <BruteTable
        columns={columns}
        rows={gyms}
        searchPlaceholder="Search clubs by name, city, or owner..."
        searchKeys={['id', 'name', 'city', 'owner', 'plan']}
        filterOptions={['ACTIVE', 'PENDING', 'TRIAL', 'EXPIRED']}
        filterKey="status"
      />
    </div>
  )
}

export function SuperAdminRegistrationsPage() {
  const [registrations, setRegistrations] = useState([])
  useEffect(() => { apiClient.get('/platform/gyms/').then(({ data }) => setRegistrations(data.map((g) => ({ ...g, owner: g.owner_name, plan: g.plan_name || 'UNASSIGNED' })))).catch(() => {}) }, [])
  const columns = [
    { key: 'id', header: 'REG ID', render: (r) => <span className="font-condensed font-bold">{r.id}</span> },
    { key: 'name', header: 'CLUB NAME', render: (r) => <span className="font-bold uppercase">{r.name}</span> },
    { key: 'owner', header: 'APPLICANT' },
    { key: 'city', header: 'CITY' },
    { key: 'plan', header: 'REQUESTED TIER' },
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
          ONBOARDING APPLICATIONS
        </div>
        <h1 className="mt-1 font-display text-4xl uppercase leading-none">GYM REGISTRATIONS</h1>
      </motion.div>

      <BruteTable
        columns={columns}
        rows={registrations}
        searchPlaceholder="Search gym applications..."
        searchKeys={['id', 'name', 'owner', 'city']}
        filterOptions={['ACTIVE', 'PENDING', 'TRIAL']}
        filterKey="status"
      />
    </div>
  )
}

export function SuperAdminApprovalsPage() {
  const { pushToast } = useAppContext()
  const [queue, setQueue] = useState([])
  useEffect(() => { apiClient.get('/platform/gyms/').then(({ data }) => setQueue(data.filter((g) => g.status === 'PENDING').map((g) => ({ ...g, owner: g.owner_name, plan: g.plan_name || 'UNASSIGNED' })))).catch(() => pushToast('COULD NOT LOAD APPROVAL QUEUE', 'dark')) }, [pushToast])

  const handleDecision = (id, status) => {
    apiClient.patch(`/platform/gyms/${id}/`, { status }).then(() => { setQueue((prev) => prev.filter((g) => g.id !== id)); pushToast(`CLUB MARKED ${status}`) }).catch(() => pushToast('COULD NOT UPDATE GYM', 'dark'))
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
          KYC &amp; LICENSE ACTIVATION QUEUE
        </div>
        <h1 className="mt-1 font-display text-4xl uppercase leading-none">GYM APPROVALS</h1>
      </motion.div>

      <div className="space-y-4">
        {queue.map((club, idx) => (
          <motion.div
            key={club.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: idx * 0.06, ease: EASE_INDUSTRIAL }}
            whileHover={{ x: -3, y: -3 }}
            className="flex flex-wrap items-center justify-between gap-4 border-4 border-[#050505] bg-[#FFFFFF] p-5 shadow-[5px_5px_0_#050505] transition-shadow hover:shadow-[7px_7px_0_#B6FF00]"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-condensed text-xs font-bold text-[#292929]">{club.id}</span>
                <StatusBadge status={club.status} />
              </div>
              <h2 className="mt-1 font-display text-3xl uppercase">{club.name}</h2>
              <p className="text-xs font-semibold text-[#292929]">
                {club.city} • Owner: {club.owner} • Plan: {club.plan}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <BruteButton
                size="sm"
                variant="lime"
                onClick={() => handleDecision(club.id, 'ACTIVE')}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>APPROVE</span>
              </BruteButton>
              <BruteButton
                size="sm"
                variant="black"
                onClick={() => handleDecision(club.id, 'REJECTED')}
              >
                <XCircle className="h-3.5 w-3.5" />
                <span>REJECT</span>
              </BruteButton>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export function SuperAdminAddGymPage() {
  const { pushToast } = useAppContext()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [city, setCity] = useState('')
  const [owner, setOwner] = useState('')
  const [plan, setPlan] = useState('')
  const [plans, setPlans] = useState([])
  useEffect(() => { apiClient.get('/platform/plans/').then(({ data }) => { setPlans(data); const preferred = data.find((item) => item.name === 'PRO NETWORK') || data[0]; if (preferred) setPlan(String(preferred.id)) }).catch(() => {}) }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await apiClient.post('/platform/gyms/', { name: name.trim(), city: city.trim(), owner_name: owner.trim(), plan: plan || null, status: 'PENDING' })
      pushToast('NEW GYM APPLICATION SAVED')
      navigate('/super-admin/gyms')
    } catch (error) { pushToast(error.response?.data?.detail || 'GYM COULD NOT BE SAVED', 'dark') }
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
          PROVISION MULTI-TENANT WORKSPACE
        </div>
        <h1 className="mt-1 font-display text-4xl uppercase leading-none">ADD NEW GYM</h1>
      </motion.div>

      <motion.form
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08, ease: EASE_INDUSTRIAL }}
        onSubmit={handleSubmit}
        className="space-y-4 border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]"
      >
        <BruteInput
          id="sa-gym-name"
          label="Club / Warehouse Name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="IRONHOUSE SOUTH DELHI"
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <BruteInput
            id="sa-gym-city"
            label="City"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="New Delhi"
          />
          <BruteInput
            id="sa-gym-owner"
            label="Owner Name"
            required
            value={owner}
            onChange={(e) => setOwner(e.target.value)}
            placeholder="Kabir Malhotra"
          />
        </div>
        <BruteSelect
          id="sa-gym-plan"
          label="SaaS Plan"
          value={plan}
          onChange={(e) => setPlan(e.target.value)}
          options={plans.map((item) => ({ value: String(item.id), label: item.name }))}
        />
        <BruteButton type="submit" variant="lime" size="lg" angled>
          <PlusSquare className="h-4 w-4 stroke-[2.5]" />
          <span>PROVISION GYM TENANT</span>
        </BruteButton>
      </motion.form>
    </div>
  )
}
