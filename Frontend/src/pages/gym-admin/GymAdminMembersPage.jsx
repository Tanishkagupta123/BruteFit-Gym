import { motion } from 'framer-motion'
import { CheckCircle2, Eye, Pencil, Trash2, UserPlus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import BruteButton from '../../components/common/BruteButton'
import BruteModal from '../../components/common/BruteModal'
import StatusBadge from '../../components/common/StatusBadge'
import BruteInput from '../../components/forms/BruteInput'
import BruteSelect from '../../components/forms/BruteSelect'
import BruteTable from '../../components/tables/BruteTable'
import { useAppContext } from '../../hooks/useAppContext'
import apiClient from '../../services/apiClient'
import { formatCurrency, formatShortDate } from '../../utils/formatters'
import { formatIndianPhone, isValidPhoneNumber, sanitizeTenDigitPhone } from '../../utils/formValidation'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'

function todayPlus(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

function mapMember(m) {
  return {
    ...m,
    id: `MBR-${m.id}`,
    planLabel: m.plan_name || 'UNASSIGNED',
    coachLabel: m.coach_name || 'UNASSIGNED',
    expiry: m.expiry_date || '',
    monthlyFee: Number(m.plan_monthly_price || 0),
  }
}

function extractError(error, fallback) {
  const detail = error?.response?.data
  if (typeof detail === 'string' && detail) return detail
  if (detail && typeof detail === 'object') {
    const first = Object.values(detail)[0]
    if (Array.isArray(first) && first[0]) return first[0]
    if (typeof first === 'string') return first
  }
  return fallback
}

const STATUS_OPTIONS = ['ACTIVE', 'TRIAL', 'EXPIRED', 'INACTIVE']

export default function GymAdminMembersPage() {
  const { pushToast, requestConfirm } = useAppContext()
  const [members, setMembers] = useState([])
  const [plans, setPlans] = useState([])
  const [coaches, setCoaches] = useState([])
  const [addOpen, setAddOpen] = useState(false)
  const [inspectMember, setInspectMember] = useState(null)
  const [editMember, setEditMember] = useState(null)
  const [saving, setSaving] = useState(false)

  const [newName, setNewName] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [newPlanId, setNewPlanId] = useState('')
  const [newCoachId, setNewCoachId] = useState('')
  const [newStatus, setNewStatus] = useState('ACTIVE')
  const [newExpiry, setNewExpiry] = useState(todayPlus(30))

  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
    status: 'ACTIVE',
    expiry: '',
    planId: '',
    coachId: '',
    goal: '',
  })

  const planOptions = useMemo(
    () => plans.map((plan) => ({ value: String(plan.id), label: plan.name })),
    [plans],
  )
  const coachOptions = useMemo(
    () => coaches.map((coach) => ({ value: String(coach.id), label: coach.name })),
    [coaches],
  )

  const loadDirectory = () => Promise.all([
    apiClient.get('/admin/members/'),
    apiClient.get('/admin/plans/'),
    apiClient.get('/admin/trainers/'),
  ]).then(([membersRes, plansRes, coachesRes]) => {
    setMembers(membersRes.data.map(mapMember))
    setPlans(plansRes.data)
    setCoaches(coachesRes.data)
    if (plansRes.data.length) {
      setNewPlanId((prev) => prev || String(plansRes.data[0].id))
    }
    if (coachesRes.data.length) {
      setNewCoachId((prev) => prev || String(coachesRes.data[0].id))
    }
  })

  useEffect(() => {
    loadDirectory().catch(() => pushToast('COULD NOT LOAD MEMBERS — CHECK API CONNECTION', 'dark'))
  }, [pushToast])

  const handleAddMember = async (e) => {
    e.preventDefault()
    if (!isValidPhoneNumber(newPhone)) {
      pushToast('ENTER A VALID 10-DIGIT MOBILE NUMBER', 'dark')
      return
    }
    setSaving(true)
    try {
      const { data } = await apiClient.post('/admin/members/', {
        name: newName.trim(),
        email: newEmail.trim(),
        phone: formatIndianPhone(newPhone),
        status: newStatus,
        expiry_date: newExpiry || null,
        plan: newPlanId ? Number(newPlanId) : null,
        coach: newCoachId ? Number(newCoachId) : null,
      })
      setMembers((prev) => [mapMember(data), ...prev])
      pushToast(`MEMBER ADDED: ${data.name.toUpperCase()}`)
      setAddOpen(false)
      setNewName('')
      setNewEmail('')
      setNewPhone('')
      setNewStatus('ACTIVE')
      setNewExpiry(todayPlus(30))
    } catch (error) {
      pushToast(extractError(error, 'MEMBER COULD NOT BE SAVED'), 'dark')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleStatus = async (id) => {
    const member = members.find((m) => m.id === id)
    if (!member) return
    const nextStatus = member.status === 'ACTIVE' ? 'EXPIRED' : 'ACTIVE'
    try {
      const { data } = await apiClient.patch(`/admin/members/${member.id.replace('MBR-', '')}/`, { status: nextStatus })
      setMembers((prev) => prev.map((m) => (m.id === id ? mapMember({ ...m, ...data }) : m)))
      pushToast('MEMBER ACCESS STATUS UPDATED')
    } catch (error) {
      pushToast(extractError(error, 'MEMBER STATUS COULD NOT BE SAVED'), 'dark')
    }
  }

  const openEdit = (member) => {
    setEditMember(member)
    setEditForm({
      name: member.name || '',
      email: member.email || '',
      phone: member.phone || '',
      status: member.status || 'ACTIVE',
      expiry: member.expiry || '',
      planId: member.plan ? String(member.plan) : '',
      coachId: member.coach ? String(member.coach) : '',
      goal: member.goal || '',
    })
  }

  const handleEditMember = async (e) => {
    e.preventDefault()
    if (!editMember) return
    setSaving(true)
    try {
      const { data } = await apiClient.patch(`/admin/members/${editMember.id.replace('MBR-', '')}/`, {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        status: editForm.status,
        expiry_date: editForm.expiry || null,
        plan: editForm.planId ? Number(editForm.planId) : null,
        coach: editForm.coachId ? Number(editForm.coachId) : null,
        goal: editForm.goal.trim(),
      })
      setMembers((prev) => prev.map((m) => (m.id === editMember.id ? mapMember(data) : m)))
      if (inspectMember?.id === editMember.id) setInspectMember(mapMember(data))
      pushToast(`MEMBER UPDATED: ${data.name.toUpperCase()}`)
      setEditMember(null)
    } catch (error) {
      pushToast(extractError(error, 'MEMBER COULD NOT BE UPDATED'), 'dark')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (member) => {
    if (!(await requestConfirm({ title: 'Delete this member?', message: `Delete ${member.name}? This permanently removes the member record.` }))) return
    try {
      await apiClient.delete(`/admin/members/${member.id.replace('MBR-', '')}/`)
      setMembers((prev) => prev.filter((m) => m.id !== member.id))
      if (inspectMember?.id === member.id) setInspectMember(null)
      pushToast(`MEMBER REMOVED: ${member.name.toUpperCase()}`, 'dark')
    } catch (error) {
      pushToast(extractError(error, 'MEMBER COULD NOT BE DELETED'), 'dark')
    }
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
      key: 'planLabel',
      header: 'PLAN',
      render: (r) => <span className="font-condensed font-bold uppercase">{r.planLabel}</span>,
    },
    {
      key: 'coachLabel',
      header: 'COACH',
      render: (r) => <span className="text-xs font-semibold uppercase">{r.coachLabel}</span>,
    },
    {
      key: 'expiry',
      header: 'EXPIRY',
      render: (r) => <span className="font-condensed text-xs font-bold">{r.expiry ? formatShortDate(r.expiry) : '—'}</span>,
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
        <div className="flex flex-nowrap items-center gap-2">
          <button
            type="button"
            onClick={() => setInspectMember(r)}
            className="shrink-0 border-2 border-[#050505] bg-[#FFFFFF] p-1.5 hover:bg-[#B6FF00]"
            aria-label={`View ${r.name}`}
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => openEdit(r)}
            className="shrink-0 border-2 border-[#050505] bg-[#FFFFFF] p-1.5 hover:bg-[#B6FF00]"
            aria-label={`Edit ${r.name}`}
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleToggleStatus(r.id)}
            className="shrink-0 whitespace-nowrap border-2 border-[#050505] bg-[#050505] px-2.5 py-1 font-condensed text-[11px] font-bold uppercase text-[#B6FF00] hover:bg-[#B6FF00] hover:text-[#050505]"
          >
            TOGGLE
          </button>
          <button
            type="button"
            onClick={() => handleDelete(r)}
            className="shrink-0 border-2 border-[#050505] bg-[#FFFFFF] p-1.5 hover:bg-[#B6FF00]"
            aria-label={`Delete ${r.name}`}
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
          searchKeys={['id', 'name', 'email', 'planLabel', 'coachLabel']}
          filterOptions={STATUS_OPTIONS}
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
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={10}
              prefix="+91"
              label="Phone"
              required
              value={newPhone}
              onChange={(e) => setNewPhone(sanitizeTenDigitPhone(e.target.value))}
              placeholder="9876543210"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <BruteSelect
              id="gm-add-plan"
              label="Membership Plan"
              value={newPlanId}
              onChange={(e) => setNewPlanId(e.target.value)}
              options={planOptions}
            />
            <BruteSelect
              id="gm-add-coach"
              label="Assigned Coach"
              value={newCoachId}
              onChange={(e) => setNewCoachId(e.target.value)}
              options={coachOptions}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <BruteSelect
              id="gm-add-status"
              label="Membership Status"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              options={STATUS_OPTIONS}
            />
            <BruteInput
              id="gm-add-expiry"
              type="date"
              label="Expiry Date"
              value={newExpiry}
              onChange={(e) => setNewExpiry(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-3 border-t-2 border-[#050505] pt-4">
            <BruteButton variant="outlineDark" onClick={() => setAddOpen(false)}>
              CANCEL
            </BruteButton>
            <BruteButton type="submit" variant="lime" angled disabled={saving}>
              <CheckCircle2 className="h-4 w-4" />
              <span>{saving ? 'CREATING…' : 'CREATE MEMBER'}</span>
            </BruteButton>
          </div>
        </form>
      </BruteModal>

      <BruteModal
        isOpen={Boolean(editMember)}
        title={editMember ? `EDIT ${editMember.name.toUpperCase()}` : ''}
        subtitle="UPDATE ACCESS, PLAN, COACH & EXPIRY"
        onClose={() => setEditMember(null)}
      >
        <form onSubmit={handleEditMember} className="space-y-4">
          <BruteInput
            id="gm-edit-name"
            label="Full Name"
            required
            value={editForm.name}
            onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <BruteInput
              id="gm-edit-email"
              type="email"
              label="Email"
              value={editForm.email}
              onChange={(e) => setEditForm((prev) => ({ ...prev, email: e.target.value }))}
            />
            <BruteInput
              id="gm-edit-phone"
              label="Phone"
              value={editForm.phone}
              disabled
              hint="Phone changes require a new member record."
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <BruteSelect
              id="gm-edit-plan"
              label="Membership Plan"
              value={editForm.planId}
              onChange={(e) => setEditForm((prev) => ({ ...prev, planId: e.target.value }))}
              options={planOptions}
            />
            <BruteSelect
              id="gm-edit-coach"
              label="Assigned Coach"
              value={editForm.coachId}
              onChange={(e) => setEditForm((prev) => ({ ...prev, coachId: e.target.value }))}
              options={coachOptions}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <BruteSelect
              id="gm-edit-status"
              label="Membership Status"
              value={editForm.status}
              onChange={(e) => setEditForm((prev) => ({ ...prev, status: e.target.value }))}
              options={STATUS_OPTIONS}
            />
            <BruteInput
              id="gm-edit-expiry"
              type="date"
              label="Expiry Date"
              value={editForm.expiry}
              onChange={(e) => setEditForm((prev) => ({ ...prev, expiry: e.target.value }))}
            />
          </div>
          <BruteInput
            id="gm-edit-goal"
            label="Training Goal"
            value={editForm.goal}
            onChange={(e) => setEditForm((prev) => ({ ...prev, goal: e.target.value }))}
            placeholder="Strength & Conditioning"
          />
          <div className="flex justify-end gap-3 border-t-2 border-[#050505] pt-4">
            <BruteButton variant="outlineDark" onClick={() => setEditMember(null)}>
              CANCEL
            </BruteButton>
            <BruteButton type="submit" variant="lime" angled disabled={saving}>
              <CheckCircle2 className="h-4 w-4" />
              <span>{saving ? 'SAVING…' : 'SAVE CHANGES'}</span>
            </BruteButton>
          </div>
        </form>
      </BruteModal>

      <BruteModal
        isOpen={Boolean(inspectMember)}
        title={inspectMember ? `${inspectMember.name} (${inspectMember.id})` : ''}
        subtitle={inspectMember ? `${inspectMember.planLabel} • ${inspectMember.phone}` : ''}
        onClose={() => setInspectMember(null)}
      >
        {inspectMember && (
          <div className="space-y-3 text-sm">
            <div className="flex justify-between border-b-2 border-[#D6D6D2] pb-2">
              <span className="font-bold">Email</span>
              <span>{inspectMember.email || '—'}</span>
            </div>
            <div className="flex justify-between border-b-2 border-[#D6D6D2] pb-2">
              <span className="font-bold">Phone</span>
              <span>{inspectMember.phone}</span>
            </div>
            <div className="flex justify-between border-b-2 border-[#D6D6D2] pb-2">
              <span className="font-bold">Assigned Coach</span>
              <span>{inspectMember.coachLabel}</span>
            </div>
            <div className="flex justify-between border-b-2 border-[#D6D6D2] pb-2">
              <span className="font-bold">Expiry Date</span>
              <span>{inspectMember.expiry ? formatShortDate(inspectMember.expiry) : '—'}</span>
            </div>
            <div className="flex justify-between border-b-2 border-[#D6D6D2] pb-2">
              <span className="font-bold">Monthly Rate</span>
              <span>{formatCurrency(inspectMember.monthlyFee)}</span>
            </div>
            <div className="flex justify-between border-b-2 border-[#D6D6D2] pb-2">
              <span className="font-bold">Goal</span>
              <span className="text-right">{inspectMember.goal || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-bold">Status</span>
              <StatusBadge status={inspectMember.status} />
            </div>
            <div className="flex justify-end gap-2 border-t-2 border-[#050505] pt-3">
              <BruteButton size="sm" variant="outlineDark" onClick={() => openEdit(inspectMember)}>
                <Pencil className="h-3.5 w-3.5" />
                <span>EDIT</span>
              </BruteButton>
              <BruteButton size="sm" variant="black" onClick={() => handleDelete(inspectMember)}>
                <Trash2 className="h-3.5 w-3.5" />
                <span>DELETE</span>
              </BruteButton>
            </div>
          </div>
        )}
      </BruteModal>
    </div>
  )
}
