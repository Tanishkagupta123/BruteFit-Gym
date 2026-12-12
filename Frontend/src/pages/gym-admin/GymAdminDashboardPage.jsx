import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import {
  ArrowRight,
  MessageSquare,
  ScanLine,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react'
import BruteBarChart from '../../components/charts/BruteBarChart'
import BruteButton from '../../components/common/BruteButton'
import StatusBadge from '../../components/common/StatusBadge'
import { GYM_ADMIN_REVENUE_CHART } from '../../data/adminPortalData'
import { useAppContext } from '../../hooks/useAppContext'
import { formatCurrency } from '../../utils/formatters'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'
import apiClient from '../../services/apiClient'

const KPI_CARDS = [
  { label: 'ACTIVE MEMBERS', accent: 'lime', Icon: Users },
  { label: 'MONTHLY REVENUE', accent: 'black', Icon: TrendingUp },
  { label: 'TODAY CHECK-INS', accent: 'white', Icon: ScanLine },
  { label: 'OPEN ENQUIRIES', accent: 'white', Icon: MessageSquare },
]

export default function GymAdminDashboardPage() {
  const { gymEnquiries, pushToast } = useAppContext()
  const [dashboard, setDashboard] = useState(null)
  const [members, setMembers] = useState([])
  const [attendance, setAttendance] = useState([])

  useEffect(() => {
    let active = true
    let failureLogged = false

    const loadDashboard = () => {
      apiClient.get('/admin/dashboard/')
        .then(({ data }) => {
          if (!active) return
          failureLogged = false
          setDashboard(data)
        })
        .catch(() => {
          if (active && !failureLogged) {
            failureLogged = true
            pushToast('DASHBOARD COULD NOT LOAD LIVE DATA', 'dark')
          }
        })
    }

    Promise.all([apiClient.get('/admin/members/'), apiClient.get('/admin/attendance/')])
      .then(([memberList, attendanceList]) => {
        if (!active) return
        setMembers(memberList.data)
        setAttendance(attendanceList.data)
      })
      .catch(() => {
        if (active) pushToast('DASHBOARD COULD NOT LOAD LIVE DATA', 'dark')
      })

    loadDashboard()
    const refreshTimer = window.setInterval(loadDashboard, 30000)
    window.addEventListener('focus', loadDashboard)

    return () => {
      active = false
      window.clearInterval(refreshTimer)
      window.removeEventListener('focus', loadDashboard)
    }
  }, [pushToast])

  const kpiCards = [
    { ...KPI_CARDS[0], value: dashboard?.active_members ?? '—', note: 'FROM MEMBER DATABASE' },
    { ...KPI_CARDS[1], value: dashboard ? formatCurrency(dashboard.monthly_revenue) : '—', note: 'PAID RECORDS THIS MONTH' },
    { ...KPI_CARDS[2], value: dashboard?.today_checkins ?? '—', note: 'CHECK-INS TODAY' },
    { ...KPI_CARDS[3], value: dashboard?.pending_enquiries ?? '—', note: 'PENDING LEADS' },
  ]
  const actualRevenueChart = dashboard?.revenue_chart || []
  const hasActualRevenue = actualRevenueChart.some((item) => Number(item.value) > 0)
  const revenueChart = hasActualRevenue
    ? actualRevenueChart
    : actualRevenueChart.map((item, index) => ({
      ...item,
      value: GYM_ADMIN_REVENUE_CHART[index]?.value ?? (index + 1) * 100,
    }))

  return (
    <div className="space-y-6">
      {/* Header Strip */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_INDUSTRIAL }}
        className="flex flex-wrap items-center justify-between gap-4 border-4 border-[#050505] bg-[#050505] p-6 text-[#FFFFFF] shadow-[6px_6px_0_#B6FF00] transition-shadow duration-200 hover:shadow-[9px_9px_0_#B6FF00]"
      >
        <div>
          <div className="inline-block border border-[#B6FF00] px-2.5 py-0.5 font-condensed text-[11px] font-bold uppercase tracking-widest text-[#B6FF00]">
            CLUB COMMAND CENTER • THE CAGE HQ
          </div>
          <h1 className="mt-2 font-display text-4xl uppercase leading-none sm:text-5xl">
            GYM ADMIN <span className="text-[#B6FF00]">DASHBOARD</span>
          </h1>
        </div>

        <div className="flex flex-wrap gap-3">
          <BruteButton to="/gym-admin/members" variant="lime" angled>
            <UserPlus className="h-4 w-4 stroke-[2.5]" />
            <span>MANAGE MEMBERS</span>
          </BruteButton>
        </div>
      </motion.div>

      {/* 4 KPI Cards with Stagger + Spring Hover */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card, idx) => {
          const IconComp = card.Icon
          const surface =
            card.accent === 'lime'
              ? 'bg-[#B6FF00] text-[#050505] shadow-[5px_5px_0_#050505] hover:shadow-[8px_8px_0_#050505]'
              : card.accent === 'black'
                ? 'bg-[#050505] text-[#FFFFFF] shadow-[5px_5px_0_#B6FF00] hover:shadow-[8px_8px_0_#B6FF00]'
                : 'bg-[#FFFFFF] text-[#050505] shadow-[5px_5px_0_#050505] hover:shadow-[8px_8px_0_#B6FF00]'

          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: idx * 0.07, ease: EASE_INDUSTRIAL }}
              whileHover={{ x: -3, y: -4 }}
              className={`border-4 border-[#050505] p-5 transition-shadow duration-200 ${surface}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-condensed text-xs font-bold uppercase tracking-widest opacity-80">
                  {card.label}
                </span>
                <IconComp className="h-5 w-5" />
              </div>
              <div
                className={`mt-2 font-display text-4xl uppercase leading-none ${
                  card.accent === 'black' ? 'text-[#B6FF00]' : ''
                }`}
              >
                {card.value}
              </div>
              <div className="mt-2 font-condensed text-xs font-bold uppercase opacity-80">
                {card.note}
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Middle Row: Monthly Revenue Chart + Live Turnstile Feed */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2, ease: EASE_INDUSTRIAL }}
          className="space-y-6 lg:col-span-7"
        >
          <BruteBarChart
            title="CLUB REVENUE TREND (₹ IN THOUSANDS)"
            subtitle={hasActualRevenue ? 'PAID RECEIPTS • LAST 6 MONTHS' : 'DEMO TREND • LIVE RECEIPTS REPLACE THIS'}
            data={revenueChart}
            isDemo={Boolean(dashboard && !hasActualRevenue)}
            loading={!dashboard}
          />

          {/* Recent Memberships Expiring */}
          <div className="border-4 border-[#050505] bg-[#FFFFFF] p-5 shadow-[5px_5px_0_#050505]">
            <div className="mb-4 flex items-center justify-between border-b-2 border-[#050505] pb-3">
              <h2 className="font-display text-2xl uppercase">RECENT MEMBER ROSTER</h2>
              <BruteButton to="/gym-admin/members" size="sm" variant="black">
                <span>ALL MEMBERS</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </BruteButton>
            </div>
            <div className="divide-y-2 divide-[#D6D6D2]">
              {members.slice(0, 4).map((m) => (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-2 py-2.5 transition-all duration-150 hover:translate-x-1 hover:bg-[#E7E7E4]"
                >
                  <div>
                    <div className="font-condensed text-sm font-bold uppercase">{m.name}</div>
                    <div className="text-xs text-[#292929]">
                      {m.plan_name || 'UNASSIGNED'} • Coach {m.coach_name || 'UNASSIGNED'}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-condensed text-xs font-bold text-[#292929]">
                      EXP {m.expiry_date || '—'}
                    </span>
                    <StatusBadge status={m.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Right Column: Turnstile + Pending Enquiries */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.28, ease: EASE_INDUSTRIAL }}
          className="space-y-6 lg:col-span-5"
        >
          <div className="border-4 border-[#050505] bg-[#FFFFFF] p-5 shadow-[5px_5px_0_#050505]">
            <div className="mb-4 flex items-center justify-between border-b-2 border-[#050505] pb-3">
              <h2 className="font-display text-2xl uppercase">LIVE FLOOR CHECK-INS</h2>
              <BruteButton to="/gym-admin/attendance" size="sm" variant="lime">
                SCANNER
              </BruteButton>
            </div>
            <div className="space-y-2.5">
              {attendance.slice(0, 4).map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between border-2 border-[#050505] bg-[#E7E7E4] p-3 transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#B6FF00]/30"
                >
                  <div>
                    <div className="font-condensed text-sm font-bold uppercase">{a.member_name}</div>
                    <div className="text-xs font-semibold text-[#292929]">
                      {a.zone} • {new Date(a.checked_in_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
              ))}
            </div>
          </div>

          <div className="border-4 border-[#050505] bg-[#050505] p-5 text-[#FFFFFF] shadow-[5px_5px_0_#B6FF00]">
            <div className="mb-4 flex items-center justify-between border-b-2 border-[#292929] pb-3">
              <h2 className="font-display text-2xl uppercase text-[#B6FF00]">INCOMING LEADS</h2>
              <BruteButton to="/gym-admin/enquiries" size="sm" variant="lime">
                OPEN DESK
              </BruteButton>
            </div>
            <div className="space-y-2.5">
              {gymEnquiries.slice(0, 3).map((enq) => (
                <div
                  key={enq.id}
                  className="flex items-center justify-between border-2 border-[#292929] bg-[#121212] p-3 transition-all duration-150 hover:border-[#B6FF00]"
                >
                  <div>
                    <div className="font-condensed text-sm font-bold uppercase">{enq.name}</div>
                    <div className="text-xs text-[#D6D6D2]">
                      {enq.interest} • {enq.source}
                    </div>
                  </div>
                  <StatusBadge status={enq.status} />
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
