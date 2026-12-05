import {
  ArrowRight,
  CalendarCheck,
  CreditCard,
  Dumbbell,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import BruteBarChart from '../../components/charts/BruteBarChart'
import BruteButton from '../../components/common/BruteButton'
import BruteModal from '../../components/common/BruteModal'
import StatusBadge from '../../components/common/StatusBadge'
import WeeklyTimetableBlock from '../../components/common/WeeklyTimetableBlock'
import {
  UPCOMING_MEMBER_SESSIONS,
  WEEKLY_ATTENDANCE_CHART,
} from '../../data/customerPortalData'
import { useAppContext } from '../../hooks/useAppContext'
import { formatCurrency, formatShortDate } from '../../utils/formatters'

export default function CustomerDashboardPage() {
  const {
    memberProfile,
    customerMembership,
    customerPayments,
    checkInLogs,
    recordMemberCheckIn,
    notifications,
  } = useAppContext()
  const [qrOpen, setQrOpen] = useState(false)

  const unreadCount = notifications.filter((n) => !n.read).length
  const latestPayment = customerPayments[0]

  return (
    <div className="space-y-6">
      {/* Top Welcome Hero Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-4 border-[#050505] bg-[#050505] p-6 text-[#FFFFFF] shadow-[6px_6px_0_#B6FF00]">
        <div>
          <div className="inline-flex items-center gap-2 border border-[#B6FF00] px-2.5 py-0.5 font-condensed text-[11px] font-bold uppercase tracking-widest text-[#B6FF00]">
            <span>MEMBER ID: {memberProfile.memberId}</span>
            <span>•</span>
            <span>{memberProfile.clubName}</span>
          </div>
          <h1 className="mt-2 font-display text-4xl uppercase leading-none sm:text-5xl">
            WELCOME BACK, <span className="text-[#B6FF00]">{memberProfile.fullName}</span>
          </h1>
          <p className="mt-1.5 text-sm text-[#D6D6D2]">
            Assigned Coach: <strong className="text-[#FFFFFF]">{memberProfile.assignedCoach}</strong>{' '}
            • Primary Goal: {memberProfile.goal}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <BruteButton variant="lime" angled onClick={() => setQrOpen(true)}>
            <QrCode className="h-4 w-4 stroke-[2.5]" />
            <span>FLOOR ENTRY QR</span>
          </BruteButton>
          <BruteButton variant="outlineLight" to="/customer/renew">
            <RefreshCw className="h-4 w-4" />
            <span>RENEW PASS</span>
          </BruteButton>
        </div>
      </div>

      {/* 4 KPI Stat Tiles */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="border-4 border-[#050505] bg-[#FFFFFF] p-5 shadow-[5px_5px_0_#050505]">
          <div className="flex items-center justify-between">
            <span className="font-condensed text-xs font-bold uppercase tracking-widest text-[#292929]">
              ACTIVE PLAN
            </span>
            <ShieldCheck className="h-5 w-5 text-[#050505]" />
          </div>
          <div className="mt-2 font-display text-4xl uppercase leading-none text-[#050505]">
            {customerMembership.planName}
          </div>
          <div className="mt-3 flex items-center justify-between">
            <StatusBadge status={customerMembership.status} />
            <span className="font-condensed text-xs font-bold uppercase text-[#292929]">
              {customerMembership.billingCycle}
            </span>
          </div>
        </div>

        <div className="border-4 border-[#050505] bg-[#B6FF00] p-5 text-[#050505] shadow-[5px_5px_0_#050505]">
          <div className="flex items-center justify-between">
            <span className="font-condensed text-xs font-bold uppercase tracking-widest">
              DAYS REMAINING
            </span>
            <CalendarCheck className="h-5 w-5" />
          </div>
          <div className="mt-2 font-display text-5xl uppercase leading-none">
            {customerMembership.daysRemaining}
          </div>
          <p className="mt-2 font-condensed text-xs font-bold uppercase">
            EXPIRES ON {formatShortDate(customerMembership.expiryDate)}
          </p>
        </div>

        <div className="border-4 border-[#050505] bg-[#FFFFFF] p-5 shadow-[5px_5px_0_#050505]">
          <div className="flex items-center justify-between">
            <span className="font-condensed text-xs font-bold uppercase tracking-widest text-[#292929]">
              LAST PAYMENT
            </span>
            <CreditCard className="h-5 w-5 text-[#050505]" />
          </div>
          <div className="mt-2 font-display text-4xl uppercase leading-none text-[#050505]">
            {latestPayment ? formatCurrency(latestPayment.amount) : '—'}
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="font-condensed text-xs font-bold uppercase text-[#292929]">
              {latestPayment?.receiptNo || 'NO RECEIPT'}
            </span>
            <Link
              to="/customer/receipts"
              className="font-condensed text-xs font-bold uppercase underline underline-offset-4 hover:bg-[#B6FF00]"
            >
              RECEIPT →
            </Link>
          </div>
        </div>

        <div className="border-4 border-[#050505] bg-[#FFFFFF] p-5 shadow-[5px_5px_0_#050505]">
          <div className="flex items-center justify-between">
            <span className="font-condensed text-xs font-bold uppercase tracking-widest text-[#292929]">
              CHECK-INS LOGGED
            </span>
            <Dumbbell className="h-5 w-5 text-[#050505]" />
          </div>
          <div className="mt-2 font-display text-5xl uppercase leading-none text-[#050505]">
            {checkInLogs.length + 14}
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="font-condensed text-xs font-bold uppercase text-[#292929]">
              {unreadCount} UNREAD ALERTS
            </span>
            <button
              type="button"
              onClick={() => recordMemberCheckIn('CALIBRATED BARBELL FLOOR')}
              className="border-2 border-[#050505] bg-[#B6FF00] px-2.5 py-0.5 font-condensed text-[11px] font-bold uppercase hover:bg-[#050505] hover:text-[#B6FF00]"
            >
              + CHECK IN
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-Column Middle Section: Attendance Chart + Upcoming Sessions & Recent Check-ins */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <BruteBarChart
            title="WEEKLY FLOOR INTENSITY (MIN)"
            subtitle="TRAINING CONSISTENCY • LAST 7 DAYS"
            data={WEEKLY_ATTENDANCE_CHART}
          />

          {/* Recent Floor Check-Ins */}
          <div className="border-4 border-[#050505] bg-[#FFFFFF] p-5 shadow-[5px_5px_0_#050505]">
            <div className="mb-4 flex items-center justify-between border-b-2 border-[#050505] pb-3">
              <div>
                <div className="font-condensed text-xs font-bold uppercase tracking-widest text-[#292929]">
                  ACCESS LOGS
                </div>
                <h2 className="font-display text-2xl uppercase">RECENT TURNSTILE CHECK-INS</h2>
              </div>
              <BruteButton
                size="sm"
                variant="lime"
                onClick={() => recordMemberCheckIn('TURF & HIIT ZONE')}
              >
                <Zap className="h-3.5 w-3.5" />
                <span>LOG CHECK-IN</span>
              </BruteButton>
            </div>

            <div className="divide-y-2 divide-[#D6D6D2]">
              {checkInLogs.slice(0, 4).map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <div className="font-condensed text-sm font-bold uppercase text-[#050505]">
                      {entry.zone}
                    </div>
                    <div className="text-xs font-semibold text-[#292929]">
                      {formatShortDate(entry.date)} • {entry.time}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-condensed text-xs font-bold uppercase text-[#292929]">
                      {entry.duration}
                    </span>
                    <StatusBadge status={entry.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Plan Snapshot + Coach Sessions */}
        <div className="space-y-6 lg:col-span-5">
          <div className="border-4 border-[#050505] bg-[#050505] p-6 text-[#FFFFFF] shadow-[5px_5px_0_#B6FF00]">
            <div className="flex items-center justify-between border-b-2 border-[#292929] pb-3">
              <div>
                <div className="font-condensed text-xs font-bold uppercase tracking-widest text-[#B6FF00]">
                  CURRENT ENTITLEMENT
                </div>
                <h2 className="font-display text-3xl uppercase">{customerMembership.planName}</h2>
              </div>
              <StatusBadge status={customerMembership.status} />
            </div>

            <ul className="mt-4 space-y-2.5 text-sm text-[#E7E7E4]">
              {customerMembership.perks.map((perk) => (
                <li key={perk} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-2 w-2 shrink-0 bg-[#B6FF00]" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap gap-3 pt-2">
              <BruteButton to="/customer/membership" variant="lime" size="sm">
                <span>MANAGE PASS</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </BruteButton>
              <BruteButton to="/customer/plans" variant="outlineLight" size="sm">
                <span>UPGRADE PLAN</span>
              </BruteButton>
            </div>
          </div>

          <div className="border-4 border-[#050505] bg-[#FFFFFF] p-5 shadow-[5px_5px_0_#050505]">
            <div className="mb-4 border-b-2 border-[#050505] pb-2.5">
              <div className="font-condensed text-xs font-bold uppercase tracking-widest text-[#292929]">
                COACHING SCHEDULE
              </div>
              <h2 className="font-display text-2xl uppercase">UPCOMING TRAINING BLOCKS</h2>
            </div>

            <div className="space-y-3">
              {UPCOMING_MEMBER_SESSIONS.map((session) => (
                <div
                  key={session.id}
                  className="border-2 border-[#050505] bg-[#E7E7E4] p-3.5 transition-colors hover:bg-[#B6FF00]/25"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-condensed text-xs font-bold uppercase text-[#292929]">
                      {session.slot}
                    </span>
                    <span className="bg-[#050505] px-2 py-0.5 font-condensed text-[10px] font-bold uppercase text-[#B6FF00]">
                      {session.zone}
                    </span>
                  </div>
                  <div className="mt-1 font-display text-xl uppercase leading-tight">
                    {session.title}
                  </div>
                  <div className="mt-1 font-condensed text-xs font-bold uppercase text-[#292929]">
                    {session.coach}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Member Weekly Workout Split & Day-by-Day Guide */}
      <div className="border-4 border-[#050505] bg-[#E7E7E4] p-6 shadow-[5px_5px_0_#050505]">
        <WeeklyTimetableBlock mode="customer" />
      </div>

      {/* Turnstile QR Modal */}
      <BruteModal
        isOpen={qrOpen}
        title="DIGITAL FLOOR ENTRY PASS"
        subtitle={`${memberProfile.memberId} • SCAN AT CLUB TURNSTILE`}
        onClose={() => setQrOpen(false)}
      >
        <div className="flex flex-col items-center space-y-4 py-2 text-center">
          <div className="border-4 border-[#050505] bg-[#FFFFFF] p-5 shadow-[6px_6px_0_#B6FF00]">
            {/* Crisp SVG QR pattern representing member pass */}
            <svg viewBox="0 0 120 120" className="h-44 w-44 text-[#050505]" aria-label="Member QR Code">
              <rect width="120" height="120" fill="#FFFFFF" />
              <rect x="8" y="8" width="32" height="32" fill="none" stroke="#050505" strokeWidth="6" />
              <rect x="17" y="17" width="14" height="14" fill="#050505" />
              <rect x="80" y="8" width="32" height="32" fill="none" stroke="#050505" strokeWidth="6" />
              <rect x="89" y="17" width="14" height="14" fill="#050505" />
              <rect x="8" y="80" width="32" height="32" fill="none" stroke="#050505" strokeWidth="6" />
              <rect x="17" y="89" width="14" height="14" fill="#050505" />
              <path
                d="M50 12h12v12H50zm12 24h12v12H62zm-12 12h12v24H50zm24 0h12v12H74zm12 12h24v12H86zm-78 0h24v12H8zm36 12h24v12H44zm36 0h12v24H80zm12 12h18v24H92zm-48 12h24v12H44z"
                fill="#050505"
              />
            </svg>
          </div>

          <div>
            <div className="font-display text-3xl uppercase">{memberProfile.fullName}</div>
            <div className="font-condensed text-xs font-bold uppercase tracking-widest text-[#292929]">
              {customerMembership.planName} • ACTIVE UNTIL{' '}
              {formatShortDate(customerMembership.expiryDate)}
            </div>
          </div>

          <div className="flex w-full justify-center gap-3 border-t-2 border-[#050505] pt-4">
            <BruteButton
              variant="lime"
              onClick={() => {
                recordMemberCheckIn('QR TURNSTILE GATE 01')
                setQrOpen(false)
              }}
            >
              SIMULATE SCAN CHECK-IN
            </BruteButton>
            <BruteButton variant="outlineDark" onClick={() => setQrOpen(false)}>
              CLOSE
            </BruteButton>
          </div>
        </div>
      </BruteModal>
    </div>
  )
}
