import { motion } from 'framer-motion'
import { Download, KeyRound, Save, ScanLine, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import BruteBarChart from '../../components/charts/BruteBarChart'
import BruteButton from '../../components/common/BruteButton'
import BruteQrCode from '../../components/common/BruteQrCode'
import StatusBadge from '../../components/common/StatusBadge'
import BruteInput from '../../components/forms/BruteInput'
import BruteTable from '../../components/tables/BruteTable'
import { GYM_ADMIN_REVENUE_CHART, INITIAL_ADMIN_ATTENDANCE } from '../../data/adminPortalData'
import { BRUTEFIT_LOCATION_CONFIG } from '../../data/gymLocationConfig'
import { useAppContext } from '../../hooks/useAppContext'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'

export function GymAdminAttendancePage() {
  const { pushToast } = useAppContext()
  const [logs, setLogs] = useState(INITIAL_ADMIN_ATTENDANCE)
  const [quickId, setQuickId] = useState('')

  const handleManualScan = (e) => {
    e.preventDefault()
    if (!quickId.trim()) return
    const next = {
      id: `AT-${905 + logs.length}`,
      memberId: quickId.trim().toUpperCase(),
      name: 'Verified Club Member',
      zone: 'THE POWER CAGE',
      checkIn: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      mode: 'DESK ENTRY',
      status: 'PRESENT',
    }
    setLogs((prev) => [next, ...prev])
    pushToast(`CHECK-IN RECORDED — ${next.memberId}`)
    setQuickId('')
  }

  const columns = [
    { key: 'id', header: 'LOG ID', render: (r) => <span className="font-condensed font-bold">{r.id}</span> },
    { key: 'memberId', header: 'MEMBER CODE' },
    { key: 'name', header: 'MEMBER NAME', render: (r) => <span className="font-bold uppercase">{r.name}</span> },
    { key: 'zone', header: 'FLOOR ZONE' },
    { key: 'checkIn', header: 'TIME' },
    { key: 'status', header: 'STATUS', render: (r) => <StatusBadge status={r.status} /> },
  ]

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_INDUSTRIAL }}
        className="grid grid-cols-1 gap-6 border-4 border-[#050505] bg-[#050505] p-6 text-[#FFFFFF] shadow-[6px_6px_0_#B6FF00] lg:grid-cols-12"
      >
        <div className="space-y-3 lg:col-span-8">
          <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#B6FF00]">
            TURNSTILE &amp; QR FLOOR CHECK-IN
          </div>
          <h1 className="font-display text-4xl uppercase leading-none">ATTENDANCE TERMINAL</h1>
          <form onSubmit={handleManualScan} className="mt-4 flex max-w-lg gap-2">
            <input
              type="text"
              value={quickId}
              onChange={(e) => setQuickId(e.target.value)}
              placeholder="ENTER MEMBER ID (E.G. BF-IND-2041)"
              className="flex-1 border-2 border-[#292929] bg-[#111111] px-3.5 py-2.5 text-sm font-bold uppercase text-[#FFFFFF] placeholder:text-[#D6D6D2]/50 focus:border-[#B6FF00] focus:outline-none"
            />
            <BruteButton type="submit" variant="lime">
              <ScanLine className="h-4 w-4" />
              <span>CHECK IN</span>
            </BruteButton>
          </form>
        </div>

        <div className="flex items-center justify-end gap-4 lg:col-span-4">
          <div className="border-2 border-[#B6FF00] bg-[#FFFFFF] p-2">
            <BruteQrCode value={BRUTEFIT_LOCATION_CONFIG.directionsUrl} size={96} />
          </div>
          <div className="text-xs text-[#D6D6D2]">
            <div className="font-condensed font-bold uppercase text-[#B6FF00]">GATE QR ACTIVE</div>
            <p className="mt-1">Members scan at desk or use digital pass ID.</p>
          </div>
        </div>
      </motion.div>

      <BruteTable
        columns={columns}
        rows={logs}
        searchPlaceholder="Search check-ins..."
        searchKeys={['memberId', 'name', 'zone', 'mode']}
        filterOptions={['PRESENT', 'TRIAL']}
        filterKey="status"
      />
    </div>
  )
}

export function GymAdminReportsPage() {
  const { pushToast } = useAppContext()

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
            REVENUE, RETENTION &amp; TIER MIX
          </div>
          <h1 className="mt-1 font-display text-4xl uppercase leading-none">
            REPORTS &amp; ANALYTICS
          </h1>
        </div>
        <BruteButton
          variant="lime"
          angled
          onClick={() => pushToast('EXPORTED MONTHLY CLUB CSV REPORT')}
        >
          <Download className="h-4 w-4" />
          <span>EXPORT CSV</span>
        </BruteButton>
      </motion.div>

      <BruteBarChart
        title="MONTHLY REVENUE PERFORMANCE (₹ K)"
        subtitle="6-MONTH CLUB GROWTH"
        data={GYM_ADMIN_REVENUE_CHART}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {[
          { label: 'MEMBER RETENTION', val: '91.4%', note: '30-Day Rolling' },
          { label: 'AVG REVENUE / MEMBER', val: '₹4,320', note: 'Up +₹280 QoQ' },
          { label: 'PT CONVERSION RATE', val: '34%', note: 'Free Session Trials' },
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: idx * 0.08, ease: EASE_INDUSTRIAL }}
            whileHover={{ x: -3, y: -4 }}
            className="border-4 border-[#050505] bg-[#FFFFFF] p-5 shadow-[5px_5px_0_#050505] transition-shadow hover:shadow-[8px_8px_0_#B6FF00]"
          >
            <div className="font-condensed text-xs font-bold uppercase text-[#292929]">{stat.label}</div>
            <div className="mt-2 font-display text-5xl uppercase">{stat.val}</div>
            <div className="mt-1 font-condensed text-xs font-bold uppercase">{stat.note}</div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export function GymAdminSettingsPage() {
  const { pushToast } = useAppContext()
  const [clubTitle, setClubTitle] = useState(BRUTEFIT_LOCATION_CONFIG.clubName)
  const [address, setAddress] = useState(BRUTEFIT_LOCATION_CONFIG.gymAddress)
  const [gstin, setGstin] = useState('07AABCB9412Q1Z5')

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_INDUSTRIAL }}
        className="border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]"
      >
        <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
          CLUB CONFIGURATION &amp; GST BILLING
        </div>
        <h1 className="mt-1 font-display text-4xl uppercase leading-none">GYM SETTINGS</h1>
      </motion.div>

      <motion.form
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08, ease: EASE_INDUSTRIAL }}
        onSubmit={(e) => {
          e.preventDefault()
          pushToast('GYM CLUB SETTINGS SAVED')
        }}
        className="space-y-4 border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]"
      >
        <BruteInput
          id="gs-club"
          label="Club Display Name"
          value={clubTitle}
          onChange={(e) => setClubTitle(e.target.value)}
        />
        <BruteInput
          id="gs-addr"
          label="Branch Address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
        <BruteInput
          id="gs-gst"
          label="Club GSTIN"
          value={gstin}
          onChange={(e) => setGstin(e.target.value)}
        />
        <BruteButton type="submit" variant="lime" size="lg" angled>
          <Save className="h-4 w-4 stroke-[2.5]" />
          <span>SAVE CLUB SETTINGS</span>
        </BruteButton>
      </motion.form>
    </div>
  )
}

export function GymAdminProfilePage() {
  const { activeUser, setActiveUser, pushToast } = useAppContext()
  const [adminName, setAdminName] = useState(activeUser.name || 'Vikram Rathore')
  const [adminEmail, setAdminEmail] = useState(activeUser.email || 'vikram@brutefit.in')

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_INDUSTRIAL }}
        className="border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]"
      >
        <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
          OWNER ACCOUNT &amp; SECURITY
        </div>
        <h1 className="mt-1 font-display text-4xl uppercase leading-none">GYM ADMIN PROFILE</h1>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <motion.form
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08, ease: EASE_INDUSTRIAL }}
          onSubmit={(e) => {
            e.preventDefault()
            setActiveUser((prev) => ({ ...prev, name: adminName, email: adminEmail }))
            pushToast('ADMIN ACCOUNT UPDATED')
          }}
          className="space-y-4 border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505] lg:col-span-7"
        >
          <BruteInput
            id="ga-prof-name"
            label="Admin Full Name"
            value={adminName}
            onChange={(e) => setAdminName(e.target.value)}
            required
          />
          <BruteInput
            id="ga-prof-email"
            type="email"
            label="Admin Email"
            value={adminEmail}
            onChange={(e) => setAdminEmail(e.target.value)}
            required
          />
          <BruteButton type="submit" variant="lime" angled>
            <ShieldCheck className="h-4 w-4 stroke-[2.5]" />
            <span>UPDATE ADMIN PROFILE</span>
          </BruteButton>
        </motion.form>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.14, ease: EASE_INDUSTRIAL }}
          className="flex flex-col justify-between border-4 border-[#050505] bg-[#050505] p-6 text-[#FFFFFF] shadow-[6px_6px_0_#B6FF00] lg:col-span-5"
        >
          <div>
            <div className="flex items-center gap-2 text-[#B6FF00]">
              <KeyRound className="h-5 w-5" />
              <h2 className="font-display text-2xl uppercase">ROLE PRIVILEGES</h2>
            </div>
            <p className="mt-3 text-sm text-[#D6D6D2]">
              Full branch operator access for THE CAGE HEADQUARTERS: member billing, trainers,
              CMS publishing, and Razorpay ledger settlement.
            </p>
          </div>
          <div className="mt-5 border-t border-[#292929] pt-3 font-condensed text-xs font-bold uppercase text-[#B6FF00]">
            2FA ENABLED • SESSION VERIFIED
          </div>
        </motion.div>
      </div>
    </div>
  )
}
