import { motion } from 'framer-motion'
import {
  ArrowRight,
  CreditCard,
  MessageSquare,
  ScanLine,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react'
import BruteBarChart from '../../components/charts/BruteBarChart'
import BruteButton from '../../components/common/BruteButton'
import StatusBadge from '../../components/common/StatusBadge'
import {
  GYM_ADMIN_REVENUE_CHART,
  INITIAL_ADMIN_ATTENDANCE,
  INITIAL_GYM_MEMBERS,
} from '../../data/adminPortalData'
import { useAppContext } from '../../hooks/useAppContext'
import { formatCurrency } from '../../utils/formatters'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'

const KPI_CARDS = [
  { label: 'ACTIVE MEMBERS', value: '542', note: '+28 THIS MONTH', accent: 'lime', Icon: Users },
  { label: 'MONTHLY REVENUE', value: formatCurrency(684000), note: '+14.2% VS NOV', accent: 'black', Icon: TrendingUp },
  { label: 'TODAY CHECK-INS', value: '184', note: 'PEAK 07:00 AM', accent: 'white', Icon: ScanLine },
  { label: 'OPEN ENQUIRIES', value: '12', note: '2 UNASSIGNED LEADS', accent: 'white', Icon: MessageSquare },
]

export default function GymAdminDashboardPage() {
  const { gymEnquiries } = useAppContext()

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
          <BruteButton to="/gym-admin/attendance" variant="outlineLight">
            <ScanLine className="h-4 w-4" />
            <span>QR CHECK-IN DESK</span>
          </BruteButton>
        </div>
      </motion.div>

      {/* 4 KPI Cards with Stagger + Spring Hover */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {KPI_CARDS.map((card, idx) => {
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
            subtitle="SUBSCRIPTIONS + PT PACKAGES • H2 2026"
            data={GYM_ADMIN_REVENUE_CHART}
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
              {INITIAL_GYM_MEMBERS.slice(0, 4).map((m) => (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-2 py-2.5 transition-all duration-150 hover:translate-x-1 hover:bg-[#E7E7E4]"
                >
                  <div>
                    <div className="font-condensed text-sm font-bold uppercase">{m.name}</div>
                    <div className="text-xs text-[#292929]">
                      {m.plan} • Coach {m.coach}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-condensed text-xs font-bold text-[#292929]">
                      EXP {m.expiry}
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
              {INITIAL_ADMIN_ATTENDANCE.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between border-2 border-[#050505] bg-[#E7E7E4] p-3 transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#B6FF00]/30"
                >
                  <div>
                    <div className="font-condensed text-sm font-bold uppercase">{a.name}</div>
                    <div className="text-xs font-semibold text-[#292929]">
                      {a.zone} • {a.checkIn}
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
            <div className="mt-4 pt-2">
              <BruteButton to="/gym-admin/payments" variant="outlineLight" size="sm" className="w-full">
                <CreditCard className="h-4 w-4" />
                <span>OPEN PAYMENTS LEDGER</span>
              </BruteButton>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
