import { motion } from 'framer-motion'
import { ArrowRight, Building2, CheckSquare, PlusSquare, TrendingUp, Users } from 'lucide-react'
import BruteBarChart from '../../components/charts/BruteBarChart'
import BruteButton from '../../components/common/BruteButton'
import StatusBadge from '../../components/common/StatusBadge'
import { INITIAL_REGISTERED_GYMS, SAAS_PLATFORM_GROWTH } from '../../data/adminPortalData'
import { formatCurrency } from '../../utils/formatters'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'

const SAAS_KPIS = [
  { label: 'ACTIVE TENANT GYMS', value: '42', note: '+6 THIS QUARTER', accent: 'lime', Icon: Building2 },
  { label: 'PLATFORM SAAS MRR', value: formatCurrency(449850), note: '+18.4% MOM', accent: 'black', Icon: TrendingUp },
  { label: 'TOTAL END MEMBERS', value: '18,420', note: 'ACROSS ALL CLUBS', accent: 'white', Icon: Users },
  { label: 'PENDING APPROVALS', value: '3', note: 'KYC REVIEW READY', accent: 'white', Icon: CheckSquare },
]

export default function SuperAdminDashboardPage() {
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_INDUSTRIAL }}
        className="flex flex-wrap items-center justify-between gap-4 border-4 border-[#050505] bg-[#050505] p-6 text-[#FFFFFF] shadow-[6px_6px_0_#B6FF00]"
      >
        <div>
          <div className="inline-block border border-[#B6FF00] px-2.5 py-0.5 font-condensed text-[11px] font-bold uppercase tracking-widest text-[#B6FF00]">
            SAAS MASTER CONSOLE • MULTI-TENANT OS
          </div>
          <h1 className="mt-2 font-display text-4xl uppercase leading-none sm:text-5xl">
            SUPER ADMIN <span className="text-[#B6FF00]">OVERVIEW</span>
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <BruteButton to="/super-admin/gyms/new" variant="lime" angled>
            <PlusSquare className="h-4 w-4 stroke-[2.5]" />
            <span>ONBOARD NEW GYM</span>
          </BruteButton>
          <BruteButton to="/super-admin/approvals" variant="outlineLight">
            <CheckSquare className="h-4 w-4" />
            <span>APPROVAL QUEUE</span>
          </BruteButton>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {SAAS_KPIS.map((card, idx) => {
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
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.07, ease: EASE_INDUSTRIAL }}
              whileHover={{ x: -3, y: -4 }}
              className={`border-4 border-[#050505] p-5 transition-shadow ${surface}`}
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <BruteBarChart
            title="PLATFORM SAAS MRR GROWTH (₹ IN 10K)"
            subtitle="SUBSCRIBED CLUBS • H2 2026"
            data={SAAS_PLATFORM_GROWTH}
          />
        </div>

        <div className="border-4 border-[#050505] bg-[#FFFFFF] p-5 shadow-[5px_5px_0_#050505] lg:col-span-5">
          <div className="mb-4 flex items-center justify-between border-b-2 border-[#050505] pb-3">
            <h2 className="font-display text-2xl uppercase">TOP TENANT CLUBS</h2>
            <BruteButton to="/super-admin/gyms" size="sm" variant="black">
              <span>VIEW ALL</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </BruteButton>
          </div>
          <div className="space-y-2.5">
            {INITIAL_REGISTERED_GYMS.map((gym) => (
              <div
                key={gym.id}
                className="flex items-center justify-between border-2 border-[#050505] bg-[#E7E7E4] p-3 transition-all duration-150 hover:translate-x-1 hover:bg-[#B6FF00]/25"
              >
                <div>
                  <div className="font-condensed text-sm font-bold uppercase">{gym.name}</div>
                  <div className="text-xs font-semibold text-[#292929]">
                    {gym.city} • {gym.members} Members
                  </div>
                </div>
                <StatusBadge status={gym.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
