import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Download, Eye, KeyRound, Monitor, Radio, Save, ScanLine, ShieldCheck, Smartphone, Tablet, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import BruteBarChart from '../../components/charts/BruteBarChart'
import BruteButton from '../../components/common/BruteButton'
import BruteQrCode from '../../components/common/BruteQrCode'
import StatusBadge from '../../components/common/StatusBadge'
import BruteInput from '../../components/forms/BruteInput'
import BruteTable from '../../components/tables/BruteTable'
import { BRUTEFIT_LOCATION_CONFIG } from '../../data/gymLocationConfig'
import { useAppContext } from '../../hooks/useAppContext'
import apiClient from '../../services/apiClient'
import { downloadCsv } from '../../utils/csv'
import { formatDuration } from '../../utils/formatters'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'

function getLocalTodayIso() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function shiftIsoDate(isoDate, offsetDays) {
  const [year, month, day] = isoDate.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  date.setDate(date.getDate() + offsetDays)
  const nextYear = date.getFullYear()
  const nextMonth = String(date.getMonth() + 1).padStart(2, '0')
  const nextDay = String(date.getDate()).padStart(2, '0')
  return `${nextYear}-${nextMonth}-${nextDay}`
}

function formatIsoDate(isoDate) {
  if (!isoDate) return ''
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function GymAdminAttendancePage() {
  const { pushToast } = useAppContext()
  const [logs, setLogs] = useState([])
  const [members, setMembers] = useState([])
  const [quickId, setQuickId] = useState('')

  useEffect(() => {
    Promise.all([apiClient.get('/admin/attendance/'), apiClient.get('/admin/members/')])
      .then(([attendanceRes, membersRes]) => {
        setMembers(membersRes.data)
        setLogs(attendanceRes.data.map((entry) => ({
          ...entry, id: `AT-${entry.id}`,
          memberId: membersRes.data.find((m) => m.id === entry.member)?.member_code || '',
          name: entry.member_name,
          checkIn: new Date(entry.checked_in_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          status: 'PRESENT',
        })))
      }).catch(() => pushToast('COULD NOT LOAD ATTENDANCE', 'dark'))
  }, [pushToast])

  const handleManualScan = async (e) => {
    e.preventDefault()
    if (!quickId.trim()) return
    const member = members.find((m) => m.member_code?.toLowerCase() === quickId.trim().toLowerCase() || String(m.id) === quickId.trim())
    if (!member) {
      pushToast('MEMBER CODE NOT FOUND ? ADD THE MEMBER FIRST', 'dark')
      return
    }
    try {
      const { data } = await apiClient.post('/admin/attendance/', {
        member: member.id, checked_in_at: new Date().toISOString(), zone: 'THE POWER CAGE', mode: 'DESK ENTRY',
      })
      const next = {
        ...data, id: `AT-${data.id}`, memberId: member.member_code, name: member.name,
        checkIn: new Date(data.checked_in_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), status: 'PRESENT',
      }
      setLogs((prev) => [next, ...prev])
      pushToast(`CHECK-IN RECORDED ? ${next.memberId}`)
      setQuickId('')
    } catch {
      pushToast('CHECK-IN COULD NOT BE SAVED', 'dark')
    }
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
  const [report, setReport] = useState(null)
  const [visitorAnalytics, setVisitorAnalytics] = useState(null)
  const [rangeDays, setRangeDays] = useState(1)
  const [anchorDate, setAnchorDate] = useState(getLocalTodayIso)
  const todayIso = getLocalTodayIso()
  const yesterdayIso = shiftIsoDate(todayIso, -1)

  useEffect(() => {
    apiClient.get('/admin/dashboard/')
      .then((dashboard) => setReport(dashboard.data))
      .catch(() => pushToast('COULD NOT LOAD REPORTS', 'dark'))
  }, [pushToast])

  useEffect(() => {
    const params = rangeDays === 0
      ? { range: 'all' }
      : rangeDays === 1
        ? { date: anchorDate }
        : { start: shiftIsoDate(anchorDate, -(rangeDays - 1)), end: anchorDate }
    apiClient.get('/admin/visitor-analytics/', { params })
      .then((analytics) => setVisitorAnalytics(analytics.data))
      .catch(() => pushToast('COULD NOT LOAD VISITOR ANALYTICS', 'dark'))
  }, [rangeDays, anchorDate, pushToast])

  const activeRange = rangeDays === 0
    ? 'all'
    : rangeDays === 1
      ? (anchorDate === todayIso ? 'today' : anchorDate === yesterdayIso ? 'yesterday' : 'custom')
      : (anchorDate === todayIso ? `${rangeDays}d` : 'custom')

  const rangeLabel = rangeDays === 0
    ? 'ALL TIME'
    : rangeDays === 1
      ? (anchorDate === todayIso ? 'TODAY' : anchorDate === yesterdayIso ? 'YESTERDAY' : formatIsoDate(anchorDate))
      : (anchorDate === todayIso
        ? `LAST ${rangeDays} DAYS`
        : `${formatIsoDate(shiftIsoDate(anchorDate, -(rangeDays - 1)))} – ${formatIsoDate(anchorDate)}`)

  const canGoNext = rangeDays !== 0 && anchorDate < todayIso

  const goPrevious = () => {
    if (rangeDays === 0) return
    setAnchorDate((prev) => shiftIsoDate(prev, -rangeDays))
  }

  const goNext = () => {
    if (rangeDays === 0) return
    setAnchorDate((prev) => {
      const next = shiftIsoDate(prev, rangeDays)
      return next > todayIso ? todayIso : next
    })
  }

  const selectPreset = (id) => {
    if (id === 'all') {
      setRangeDays(0)
      return
    }
    if (id === '7d' || id === '30d') {
      setRangeDays(id === '7d' ? 7 : 30)
      setAnchorDate(todayIso)
      return
    }
    setRangeDays(1)
    setAnchorDate(id === 'yesterday' ? yesterdayIso : todayIso)
  }

  const deviceIcons = { Mobile: Smartphone, Desktop: Monitor, Tablet }
  const formatPageName = (path) => {
    const labels = {
      '/': 'Home',
      '/about': 'About',
      '/services': 'Services',
      '/trainers': 'Trainers',
      '/membership': 'Membership Plans',
      '/gallery': 'Gallery',
      '/contact': 'Contact',
    }
    return labels[path] || path
  }

  const handleExportCsv = () => {
    if (!report && !visitorAnalytics) {
      pushToast('REPORT DATA NOT LOADED YET — TRY AGAIN IN A MOMENT', 'dark')
      return
    }

    const rows = [
      ['Section', 'Metric', 'Value'],
      ['Report', 'Title', 'BRUTE|FIT Club Report'],
      ['Report', 'Generated', new Date().toLocaleString('en-IN')],
      ['Report', 'Analytics Range', rangeLabel],
    ]

    if (report) {
      rows.push(
        ['Summary', 'Active Members', report.active_members ?? ''],
        ['Summary', 'Monthly Revenue (INR)', Number(report.monthly_revenue || 0)],
        ['Summary', 'Pending Enquiries', report.pending_enquiries ?? ''],
        ['Summary', "Today's Check-ins", report.today_checkins ?? ''],
      )

      for (const point of report.revenue_chart || []) {
        rows.push(['Revenue Trend', point.label || '', `₹${Number(point.value || 0)}K`])
      }
    }

    if (visitorAnalytics) {
      rows.push(
        ['Visitor Summary', `Unique Browsers (${rangeLabel})`, visitorAnalytics.visitors_today ?? ''],
        ['Visitor Summary', 'Active Last 5 Min', visitorAnalytics.active_visitors ?? ''],
        ['Visitor Summary', `Page Views (${rangeLabel})`, visitorAnalytics.page_views_today ?? ''],
        ['Visitor Summary', `Visits (${rangeLabel})`, visitorAnalytics.visits_today ?? ''],
      )

      for (const device of visitorAnalytics.device_breakdown || []) {
        rows.push([
          'Device Breakdown',
          device.device_type || 'Unknown',
          `${device.visitors ?? 0} (${device.percentage ?? 0}%)`,
        ])
      }

      for (const page of visitorAnalytics.top_pages || []) {
        rows.push([
          'Top Pages',
          `${formatPageName(page.page_path)} (${page.page_path})`,
          `${page.views ?? 0} views`,
        ])
      }
    }

    downloadCsv(`brutefit-club-report-${todayIso}.csv`, rows)
    pushToast('CLUB REPORT CSV DOWNLOADED')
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
            REVENUE, RETENTION &amp; TIER MIX
          </div>
          <h1 className="mt-1 font-display text-4xl uppercase leading-none">
            REPORTS &amp; ANALYTICS
          </h1>
        </div>
        <BruteButton
          variant="lime"
          angled
          onClick={handleExportCsv}
        >
          <Download className="h-4 w-4" />
          <span>EXPORT CSV</span>
        </BruteButton>
      </motion.div>

      <BruteBarChart
        title="MONTHLY REVENUE PERFORMANCE (₹ K)"
        subtitle="6-MONTH CLUB GROWTH"
        data={report?.revenue_chart || []}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {[
          { label: 'ACTIVE MEMBERS', val: report?.active_members ?? '-', note: 'CURRENT DATABASE COUNT' },
          { label: 'MONTH REVENUE', val: report ? `₹${Number(report.monthly_revenue).toLocaleString('en-IN')}` : '-', note: 'PAID RECORDS THIS MONTH' },
          { label: 'PENDING ENQUIRIES', val: report?.pending_enquiries ?? '-', note: 'OPEN FOLLOW-UPS' },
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

      <section className="space-y-5 border-t-4 border-[#050505] pt-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
              ANONYMOUS WEBSITE ACTIVITY • {rangeLabel}
            </div>
            <h2 className="mt-1 font-display text-3xl uppercase">VISITOR INSIGHTS</h2>
            <p className="mt-1 text-xs text-[#525252]">
              Tracks device/browser, approximate city, traffic source, pages journey, and new vs returning visits.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'today', label: 'TODAY' },
              { id: 'yesterday', label: 'YESTERDAY' },
              { id: '7d', label: '7 DAYS' },
              { id: '30d', label: '30 DAYS' },
              { id: 'all', label: 'ALL TIME' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectPreset(item.id)}
                className={`border-2 border-[#050505] px-3 py-1.5 font-condensed text-xs font-bold uppercase transition-colors ${
                  activeRange === item.id
                    ? 'bg-[#B6FF00] text-[#050505]'
                    : 'bg-[#FFFFFF] text-[#050505] hover:bg-[#E7E7E4]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="flex items-center border-2 border-[#050505] bg-[#FFFFFF]">
              <button
                type="button"
                onClick={goPrevious}
                disabled={rangeDays === 0}
                aria-label="Previous period"
                className="border-r-2 border-[#050505] px-2 py-1.5 hover:bg-[#B6FF00] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <input
                type="date"
                aria-label="Filter analytics by date"
                max={todayIso}
                value={rangeDays === 1 ? anchorDate : ''}
                onChange={(e) => {
                  setRangeDays(1)
                  setAnchorDate(e.target.value || todayIso)
                }}
                className="border-0 bg-transparent px-2.5 py-1 font-condensed text-xs font-bold uppercase text-[#050505] focus:outline-none"
              />
              <button
                type="button"
                onClick={goNext}
                disabled={!canGoNext}
                aria-label="Next period"
                className="border-l-2 border-[#050505] px-2 py-1.5 hover:bg-[#B6FF00] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: `UNIQUE BROWSERS (${rangeLabel})`, value: visitorAnalytics?.visitors_today ?? '—', Icon: Users },
            { label: 'ACTIVE LAST 5 MIN', value: visitorAnalytics?.active_visitors ?? '—', Icon: Radio },
            { label: `PAGE VIEWS (${rangeLabel})`, value: visitorAnalytics?.page_views_today ?? '—', Icon: Eye },
            { label: `VISITS (${rangeLabel})`, value: visitorAnalytics?.visits_today ?? '—', Icon: Monitor },
          ].map(({ label, value, Icon }) => (
            <div key={label} className="border-2 border-[#050505] bg-[#FFFFFF] p-4 shadow-[4px_4px_0_#050505]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-condensed text-xs font-bold uppercase tracking-wider">{label}</span>
                <Icon className="h-4 w-4" />
              </div>
              <div className="mt-2 font-display text-4xl">{value}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="border-2 border-[#050505] bg-[#FFFFFF] p-5 shadow-[4px_4px_0_#050505]">
            <h3 className="mb-4 border-b-2 border-[#050505] pb-2 font-display text-xl uppercase">
              DEVICE BREAKDOWN
            </h3>
            {visitorAnalytics?.device_breakdown?.length ? (
              <div className="space-y-3">
                {visitorAnalytics.device_breakdown.map((device) => {
                  const Icon = deviceIcons[device.device_type] || Monitor
                  return (
                    <div key={device.device_type}>
                      <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                        <span className="inline-flex items-center gap-2 font-bold">
                          <Icon className="h-4 w-4" />
                          {device.device_type}
                        </span>
                        <span>{device.visitors} ({device.percentage}%)</span>
                      </div>
                      <div className="h-2 border border-[#050505] bg-[#E7E7E4]">
                        <div
                          className="h-full bg-[#B6FF00]"
                          style={{ width: `${Math.min(device.percentage, 100)}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-sm text-[#525252]">No visitor data for today yet.</p>
            )}
          </div>

          <div className="border-2 border-[#050505] bg-[#FFFFFF] p-5 shadow-[4px_4px_0_#050505]">
            <h3 className="mb-4 border-b-2 border-[#050505] pb-2 font-display text-xl uppercase">
              TOP VIEWED PAGES ({rangeLabel})
            </h3>
            {visitorAnalytics?.top_pages?.length ? (
              <ol className="space-y-2">
                {visitorAnalytics.top_pages.map((page, index) => (
                  <li key={page.page_path} className="flex items-center justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate">
                      <span className="mr-2 font-bold text-[#737373]">{index + 1}.</span>
                      <span className="font-bold">{formatPageName(page.page_path)}</span>
                      {formatPageName(page.page_path) !== page.page_path && (
                        <span className="ml-2 text-xs text-[#737373]">{page.page_path}</span>
                      )}
                    </span>
                    <span className="shrink-0 font-condensed font-bold">{page.views} views</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-[#525252]">No page views recorded today yet.</p>
            )}
          </div>
        </div>

        <div className="overflow-hidden border-2 border-[#050505] bg-[#FFFFFF] shadow-[4px_4px_0_#050505]">
          <div className="border-b-2 border-[#050505] bg-[#050505] px-4 py-3 text-[#FFFFFF]">
            <h3 className="font-display text-xl uppercase text-[#B6FF00]">RECENT ANONYMOUS PAGE VISITS</h3>
          </div>
          {visitorAnalytics?.recent_visits?.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-[#E7E7E4] font-condensed text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3">Device / Browser</th>
                    <th className="px-4 py-3">City (Approx)</th>
                    <th className="px-4 py-3">Source</th>
                    <th className="px-4 py-3">Page &amp; Journey</th>
                    <th className="px-4 py-3">Visit</th>
                    <th className="px-4 py-3">Active Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D6D6D2]">
                  {visitorAnalytics.recent_visits.map((visit) => {
                    const journeyText = (visit.session_pages || [])
                      .map((p) => `${formatPageName(p.page_path)}${p.duration_seconds ? ` (${formatDuration(p.duration_seconds)})` : ''}`)
                      .join(' → ')
                    return (
                      <tr key={visit.id}>
                        <td className="whitespace-nowrap px-4 py-3">
                          {rangeDays === 1
                            ? new Date(visit.time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
                            : new Date(visit.time).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-bold">{visit.device_model || visit.device_type} • {visit.browser_name}</div>
                          <div className="text-xs text-[#737373]">{visit.os_name}</div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <span className="font-semibold">{visit.city || 'Unknown'}</span>
                        </td>
                        <td className="px-4 py-3">
                          {visit.source || 'Direct / unknown'}
                          {visit.campaign && <div className="text-xs text-[#737373]">{visit.campaign}</div>}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-bold">{formatPageName(visit.page_path)}</div>
                          {journeyText && (
                            <div className="mt-0.5 text-xs text-[#525252]">{journeyText}</div>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <span className={`inline-block border border-[#050505] px-2 py-0.5 font-condensed text-[11px] font-bold uppercase ${visit.is_returning ? 'bg-[#B6FF00] text-[#050505]' : 'bg-[#E7E7E4] text-[#050505]'}`}>
                            {visit.is_returning ? `Visit #${visit.visit_count}` : 'New'}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">{formatDuration(visit.duration_seconds)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="p-5 text-sm text-[#525252]">No visitor data for today yet.</p>
          )}
        </div>
      </section>
    </div>
  )
}

export function GymAdminSettingsPage() {
  const { pushToast } = useAppContext()
  const [clubTitle, setClubTitle] = useState(BRUTEFIT_LOCATION_CONFIG.clubName)
  const [address, setAddress] = useState(BRUTEFIT_LOCATION_CONFIG.gymAddress)
  const [gstin, setGstin] = useState('07AABCB9412Q1Z5')

  useEffect(() => {
    apiClient.get('/admin/club-settings/').then(({ data }) => {
      setClubTitle(data.name)
      setAddress(data.address)
      setGstin(data.gstin)
    }).catch(() => pushToast('COULD NOT LOAD CLUB SETTINGS', 'dark'))
  }, [pushToast])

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
        onSubmit={async (e) => {
          e.preventDefault()
          try {
            await apiClient.put('/admin/club-settings/', { name: clubTitle, address, gstin })
            pushToast('GYM CLUB SETTINGS SAVED')
          } catch {
            pushToast('CLUB SETTINGS COULD NOT BE SAVED', 'dark')
          }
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
  const [adminName, setAdminName] = useState(activeUser.name || '')
  const [adminEmail, setAdminEmail] = useState(activeUser.email || '')

  useEffect(() => {
    apiClient.get('/admin/profile/').then(({ data }) => {
      setAdminName(data.name)
      setAdminEmail(data.email)
    }).catch(() => pushToast('COULD NOT LOAD ADMIN PROFILE', 'dark'))
  }, [pushToast])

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
          onSubmit={async (e) => {
            e.preventDefault()
            try {
              const { data } = await apiClient.patch('/admin/profile/', { name: adminName, email: adminEmail })
              setActiveUser((prev) => ({ ...prev, name: data.name, email: data.email }))
              pushToast('ADMIN ACCOUNT UPDATED')
            } catch {
              pushToast('ADMIN ACCOUNT COULD NOT BE UPDATED', 'dark')
            }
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
