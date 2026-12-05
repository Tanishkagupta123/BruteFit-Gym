import { motion } from 'framer-motion'
import { CheckCircle2, Eye, UserPlus } from 'lucide-react'
import { useState } from 'react'
import BruteButton from '../../components/common/BruteButton'
import BruteModal from '../../components/common/BruteModal'
import StatusBadge from '../../components/common/StatusBadge'
import BruteInput from '../../components/forms/BruteInput'
import BruteSelect from '../../components/forms/BruteSelect'
import BruteTable from '../../components/tables/BruteTable'
import { INITIAL_GYM_MEMBERS } from '../../data/adminPortalData'
import { useAppContext } from '../../hooks/useAppContext'
import { formatCurrency } from '../../utils/formatters'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'

export default function GymAdminMembersPage() {
  const { pushToast } = useAppContext()
  const [members, setMembers] = useState(INITIAL_GYM_MEMBERS)
  const [addOpen, setAddOpen] = useState(false)
  const [inspectMember, setInspectMember] = useState(null)
  const [newName, setNewName] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [newPlan, setNewPlan] = useState('BEAST PRO')
  const [newCoach, setNewCoach] = useState('Arjun Verma')

  const handleAddMember = (e) => {
    e.preventDefault()
    const feeMap = { 'IRON BASE': 2499, 'BEAST PRO': 3999, 'APEX ELITE': 6499 }
    const created = {
      id: `MBR-${107 + members.length}`,
      name: newName.trim(),
      email: newEmail.trim(),
      phone: newPhone.trim(),
      plan: newPlan,
      status: 'ACTIVE',
      expiry: '2027-01-30',
      coach: newCoach,
      monthlyFee: feeMap[newPlan] || 3999,
    }
    setMembers((prev) => [created, ...prev])
    pushToast(`MEMBER ADDED — ${created.name.toUpperCase()}`)
    setAddOpen(false)
    setNewName('')
    setNewEmail('')
    setNewPhone('')
  }

  const toggleStatus = (id) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, status: m.status === 'ACTIVE' ? 'EXPIRED' : 'ACTIVE' } : m,
      ),
    )
    pushToast('MEMBER ACCESS STATUS UPDATED')
  }

  const columns = [
    {
      key: 'id',
      header: 'ID',
      render: (r) => <span className="font-condensed font-bold uppercase">{r.id}</span>,
    },
    {
      key: 'name',
      header: 'MEMBER',
      render: (r) => (
        <div>
          <div className="font-condensed text-sm font-bold uppercase">{r.name}</div>
          <div className="text-xs text-[#292929]">{r.email}</div>
        </div>
      ),
    },
    {
      key: 'plan',
      header: 'PLAN',
      render: (r) => <span className="font-condensed font-bold uppercase">{r.plan}</span>,
    },
    {
      key: 'coach',
      header: 'COACH',
      render: (r) => <span className="text-xs font-semibold uppercase">{r.coach}</span>,
    },
    {
      key: 'expiry',
      header: 'EXPIRY',
      render: (r) => <span className="font-condensed text-xs font-bold">{r.expiry}</span>,
    },
    {
      key: 'status',
      header: 'STATUS',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      header: 'ACTIONS',
      render: (r) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInspectMember(r)}
            className="border-2 border-[#050505] bg-[#FFFFFF] p-1.5 hover:bg-[#B6FF00]"
            aria-label={`View ${r.name}`}
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => toggleStatus(r.id)}
            className="border-2 border-[#050505] bg-[#050505] px-2.5 py-1 font-condensed text-[11px] font-bold uppercase text-[#B6FF00] hover:bg-[#B6FF00] hover:text-[#050505]"
          >
            TOGGLE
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
        className="flex flex-wrap items-center justify-between gap-4 border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]"
      >
        <div>
          <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
            DIRECTORY &amp; ACCESS CONTROL
          </div>
          <h1 className="mt-1 font-display text-4xl uppercase leading-none">
            MEMBERS ({members.length})
          </h1>
        </div>
        <BruteButton variant="lime" angled onClick={() => setAddOpen(true)}>
          <UserPlus className="h-4 w-4 stroke-[2.5]" />
          <span>ADD NEW MEMBER</span>
        </BruteButton>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08, ease: EASE_INDUSTRIAL }}
      >
        <BruteTable
          columns={columns}
          rows={members}
          searchPlaceholder="Search members by name, ID, email, or coach..."
          searchKeys={['id', 'name', 'email', 'plan', 'coach']}
          filterOptions={['ACTIVE', 'TRIAL', 'EXPIRED']}
          filterKey="status"
        />
      </motion.div>

      <BruteModal
        isOpen={addOpen}
        title="REGISTER NEW GYM MEMBER"
        subtitle="ISSUE DIGITAL PASS & ASSIGN COACH"
        onClose={() => setAddOpen(false)}
      >
        <form onSubmit={handleAddMember} className="space-y-4">
          <BruteInput
            id="gm-add-name"
            label="Full Name"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Karan Sharma"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <BruteInput
              id="gm-add-email"
              type="email"
              label="Email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="karan@example.com"
            />
            <BruteInput
              id="gm-add-phone"
              type="tel"
              label="Phone"
              required
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder="+91 98765 43210"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <BruteSelect
              id="gm-add-plan"
              label="Membership Plan"
              value={newPlan}
              onChange={(e) => setNewPlan(e.target.value)}
              options={['IRON BASE', 'BEAST PRO', 'APEX ELITE']}
            />
            <BruteSelect
              id="gm-add-coach"
              label="Assigned Coach"
              value={newCoach}
              onChange={(e) => setNewCoach(e.target.value)}
              options={['Arjun Verma', 'Ananya Rao', 'Kabir Nair', 'Vikram Rathore', 'Meera Joshi']}
            />
          </div>
          <div className="flex justify-end gap-3 border-t-2 border-[#050505] pt-4">
            <BruteButton variant="outlineDark" onClick={() => setAddOpen(false)}>
              CANCEL
            </BruteButton>
            <BruteButton type="submit" variant="lime" angled>
              <CheckCircle2 className="h-4 w-4" />
              <span>CREATE MEMBER</span>
            </BruteButton>
          </div>
        </form>
      </BruteModal>

      <BruteModal
        isOpen={Boolean(inspectMember)}
        title={inspectMember ? `${inspectMember.name} (${inspectMember.id})` : ''}
        subtitle={inspectMember ? `${inspectMember.plan} • ${inspectMember.phone}` : ''}
        onClose={() => setInspectMember(null)}
      >
        {inspectMember && (
          <div className="space-y-3 text-sm">
            <div className="flex justify-between border-b-2 border-[#D6D6D2] pb-2">
              <span className="font-bold">Email</span>
              <span>{inspectMember.email}</span>
            </div>
            <div className="flex justify-between border-b-2 border-[#D6D6D2] pb-2">
              <span className="font-bold">Assigned Coach</span>
              <span>{inspectMember.coach}</span>
            </div>
            <div className="flex justify-between border-b-2 border-[#D6D6D2] pb-2">
              <span className="font-bold">Monthly Rate</span>
              <span>{formatCurrency(inspectMember.monthlyFee)}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-bold">Status</span>
              <StatusBadge status={inspectMember.status} />
            </div>
          </div>
        )}
      </BruteModal>
    </div>
  )
}
