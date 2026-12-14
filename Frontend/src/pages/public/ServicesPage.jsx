import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Check, CheckCircle2, Clock, Flame } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import colorBarbellPullImg from '../../assets/images/color-barbell-pull.webp'
import colorBattleRopesImg from '../../assets/images/color-battle-ropes.webp'
import colorSquatRackImg from '../../assets/images/color-squat-rack.webp'
import serviceColorCardioImg from '../../assets/images/service-color-cardio.webp'
import serviceColorMobilityImg from '../../assets/images/service-color-mobility.webp'
import serviceColorStrengthImg from '../../assets/images/service-color-strength.webp'
import serviceStrengthWomanImg from '../../assets/images/service-strength-woman.webp'
import BruteButton from '../../components/common/BruteButton'
import BruteModal from '../../components/common/BruteModal'
import { BruteClipReveal, BruteColorBox, BruteHeroFrame, BruteKineticTicker, BruteReveal } from '../../components/common/MotionPrimitives'
import { BookingConfirmationTicket } from '../../components/common/StateViews'
import StatusBadge from '../../components/common/StatusBadge'
import WeeklyTimetableBlock from '../../components/common/WeeklyTimetableBlock'
import BruteInput from '../../components/forms/BruteInput'
import { SERVICES_CATALOG, WEEKLY_TIMETABLE } from '../../data/publicPagesData'
import { useAppContext } from '../../hooks/useAppContext'
import { formatIndianPhone, sanitizeTenDigitPhone, validateLeadFields } from '../../utils/formValidation'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'
import apiClient from '../../services/apiClient'

const IMAGE_MAP = {
  squat: colorSquatRackImg,
  ropes: colorBattleRopesImg,
  pt: serviceColorStrengthImg,
  olympic: colorBarbellPullImg,
  hyrox: serviceColorCardioImg,
  recovery: serviceColorMobilityImg,
}

const IMAGE_POS_MAP = {
  squat: 'object-[50%_20%]',
  ropes: 'object-[35%_25%]',
  pt: 'object-[50%_18%]',
  olympic: 'object-center',
  hyrox: 'object-[50%_20%]',
  recovery: 'object-[50%_18%]',
}

const SERVICE_CATEGORIES = ['ALL', 'STRENGTH', 'CONDITIONING', 'COACHING', 'RECOVERY']
const DAYS = ['ALL', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

export default function ServicesPage() {
  const [selectedCategory, setSelectedCategory] = useState('ALL')
  const [selectedDay, setSelectedDay] = useState('ALL')
  const [activeService, setActiveService] = useState(null)
  const [bookingSession, setBookingSession] = useState(null)
  const [reservedPass, setReservedPass] = useState(null)
  const [reservedIds, setReservedIds] = useState([])
  const [bookingForm, setBookingForm] = useState({ name: '', phone: '', email: '', note: '' })
  const [bookingErrors, setBookingErrors] = useState({})
  const [services, setServices] = useState(SERVICES_CATALOG)
  const { submitJoinEnquiry, pushToast } = useAppContext()

  useEffect(() => {
    apiClient.get('/public/services/').then(({ data }) => {
      if (Array.isArray(data)) setServices(data.map((service) => ({
        ...service, title: service.name, summary: service.description, imageKey: service.image_key,
        scheduleNote: service.schedule_note, intensity: service.intensity,
      })))
    }).catch(() => {})
  }, [])

  const handleOpenBooking = (row) => {
    setBookingErrors({})
    setReservedPass(null)
    setBookingSession(row)
  }

  const handleReserveSubmit = async (e) => {
    e.preventDefault()
    if (!bookingSession) return
    const nextErrors = validateLeadFields({
      name: bookingForm.name,
      phone: bookingForm.phone,
      email: bookingForm.email,
    })
    if (Object.keys(nextErrors).length > 0) {
      setBookingErrors(nextErrors)
      return
    }
    try {
      const saved = await submitJoinEnquiry({
        name: bookingForm.name,
        phone: formatIndianPhone(bookingForm.phone),
        email: bookingForm.email,
        interest: `${bookingSession.program} (${bookingSession.day} ${bookingSession.time} • Coach ${bookingSession.coach})${bookingForm.note ? ` — ${bookingForm.note}` : ''}`,
        source: 'Services Class Reservation',
      })
      setReservedIds((prev) => (prev.includes(bookingSession.id) ? prev : [...prev, bookingSession.id]))
      setReservedPass({
        ...saved,
        program: bookingSession.program,
        day: bookingSession.day,
        time: bookingSession.time,
        coach: bookingSession.coach,
        zone: bookingSession.zone,
      })
      setBookingForm({ name: '', phone: '', email: '', note: '' })
      setBookingErrors({})
    } catch (error) {
      pushToast(error.message || 'RESERVATION COULD NOT BE SENT — PLEASE RETRY', 'dark')
    }
  }

  const filteredServices = useMemo(() => {
    if (selectedCategory === 'ALL') return services
    return services.filter((s) => s.category === selectedCategory)
  }, [selectedCategory, services])

  const filteredTimetable = useMemo(() => {
    if (selectedDay === 'ALL') return WEEKLY_TIMETABLE
    return WEEKLY_TIMETABLE.filter((row) => row.day === selectedDay)
  }, [selectedDay])

  return (
    <div className="w-full min-w-0 overflow-x-clip bg-[#050505] text-[#FFFFFF]">
      {/* 1. HERO BANNER */}
      <section className="border-b-4 border-[#050505] bg-[#050505]">
        <div className="mx-auto grid w-full grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-12 lg:px-8 lg:py-14">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1, ease: EASE_INDUSTRIAL }}
            className="space-y-5 lg:col-span-6"
          >
            <div className="inline-block border-2 border-[#B6FF00] px-3 py-1 font-condensed text-xs font-bold uppercase tracking-widest text-[#B6FF00]">
              02 / TRAINING PROGRAMS &amp; SYSTEMS
            </div>
            <h1 className="font-display text-5xl uppercase leading-[1.04] tracking-tight text-[#FFFFFF] sm:text-6xl lg:text-[80px]">
              ELITE TRAINING
              <br />
              <span className="text-[#B6FF00]">SYSTEMS.</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#E7E7E4]">
              Every discipline inside BRUTE|FIT follows structured progression — from raw barbell powerlifting and Olympic technique to high-output Metcon conditioning and cryo recovery.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/membership"
                className="brute-angle-both inline-flex items-center gap-2 bg-[#B6FF00] px-7 py-3.5 font-condensed text-sm font-bold uppercase tracking-wider text-[#050505] hover:bg-[#FFFFFF]"
              >
                <span aria-hidden="true" className="brute-gleam-pingpong brute-gleam-pingpong--light" />
                <span className="relative z-10">COMPARE MEMBERSHIPS</span>
                <ArrowRight className="relative z-10 h-4 w-4 stroke-[2.5]" />
              </Link>
              <Link
                to="/contact"
                className="brute-angle-both brute-angle-outline-white inline-flex items-center gap-2 px-7 py-3.5 font-condensed text-sm font-bold uppercase tracking-wider"
              >
                BOOK FREE TRIAL
              </Link>
            </div>
          </motion.div>

          <BruteHeroFrame
            src={serviceStrengthWomanImg}
            alt="Female athlete performing barbell squat inside BRUTE FIT"
            badgeLeft="STRENGTH FLOOR // THE CAGE"
            badgeRight="CALIBRATED IRON"
            heightClass="h-[380px]"
            offset={22}
          />
        </div>

        {/* Category Filter Strip with animated active highlight */}
        <div className="border-t-4 border-[#050505] bg-[#B6FF00] px-4 py-3.5 text-[#050505] sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full flex-wrap items-center justify-between gap-3 sm:gap-4">
            <BruteClipReveal>
              <span className="font-display text-xl uppercase sm:text-2xl">FILTER BY DISCIPLINE:</span>
            </BruteClipReveal>
            <div className="flex flex-wrap gap-2">
              {SERVICE_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`relative border-2 border-[#050505] px-4 py-1.5 font-condensed text-xs font-bold uppercase tracking-wider transition-colors ${
                      active ? 'text-[#B6FF00]' : 'bg-[#FFFFFF] text-[#050505] hover:bg-[#E7E7E4]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="service-filter-bg"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 bg-[#050505]"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
        <BruteKineticTicker />
      </section>

      {/* 2. SERVICES GRID WITH SMOOTH LAYOUT TRANSITIONS */}
      <section className="border-b-4 border-[#050505] bg-concrete py-12 text-[#050505] lg:py-16">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          {filteredServices.length === 0 ? (
            <div className="border-4 border-[#050505] bg-[#FFFFFF] p-8 text-center shadow-[6px_6px_0_#050505]">
              <div className="font-display text-3xl uppercase">TRAINING PROGRAMS UPDATING</div>
              <p className="mt-2 text-sm text-[#292929]">
                New class schedules and floor programs are being finalized. Contact our front desk to reserve a personalized training session.
              </p>
            </div>
          ) : (
          <motion.div layout className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filteredServices.map((service, idx) => (
                <motion.article
                  key={service.id}
                  layout
                  initial={{ opacity: 0, scale: 0.94, y: 24 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  exit={{ opacity: 0, scale: 0.94, y: -8 }}
                  transition={{ duration: 0.4, delay: Math.min(idx * 0.08, 0.25), ease: EASE_INDUSTRIAL }}
                  whileHover={{ x: -3, y: -6 }}
                  className="group flex flex-col justify-between border-4 border-[#050505] bg-[#FFFFFF] shadow-[6px_6px_0_#050505] transition-shadow duration-200 hover:shadow-[9px_9px_0_#B6FF00]"
                >
                  <div>
                    <BruteColorBox className="relative aspect-[16/10] w-full overflow-hidden border-b-4 border-[#050505] bg-[#050505]">
                      <img
                        src={IMAGE_MAP[service.imageKey] || colorSquatRackImg}
                        alt={service.title}
                        className={`brute-color-img h-full w-full object-cover ${IMAGE_POS_MAP[service.imageKey] || 'object-center'} group-hover:scale-108`}
                      />
                      <span className="absolute left-3 top-3 border-2 border-[#050505] bg-[#B6FF00] px-2.5 py-0.5 font-condensed text-xs font-bold uppercase text-[#050505] transition-colors duration-200 group-hover:bg-[#050505] group-hover:text-[#B6FF00]">
                        {service.category}
                      </span>
                    </BruteColorBox>

                    <div className="p-5">
                      <div className="flex items-center gap-4 font-condensed text-xs font-bold uppercase text-[#292929]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {service.duration}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Flame className="h-3.5 w-3.5" />
                          {service.intensity}
                        </span>
                      </div>

                      <h2 className="mt-2 font-display text-3xl uppercase leading-[0.95] text-[#050505]">
                        {service.title}
                      </h2>
                      <p className="mt-2 text-sm text-[#292929]">{service.summary}</p>

                      <ul className="mt-4 space-y-1.5 border-t-2 border-[#D6D6D2] pt-4">
                        {service.features.map((feat) => (
                          <li
                            key={feat}
                            className="flex items-center gap-2 font-condensed text-xs font-bold uppercase text-[#050505] transition-transform duration-200 group-hover:translate-x-0.5"
                          >
                            <Check className="h-3.5 w-3.5 shrink-0 stroke-[3]" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex items-stretch border-t-4 border-[#050505]">
                    <button
                      type="button"
                      onClick={() => setActiveService(service)}
                      className="flex-1 bg-[#E7E7E4] px-4 py-3 text-left font-condensed text-xs font-bold uppercase tracking-wider text-[#050505] transition-colors hover:bg-[#050505] hover:text-[#B6FF00]"
                    >
                      PROGRAM BRIEF &amp; SCHEDULE
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveService(service)}
                      aria-label={`Open ${service.title} details`}
                      className="flex w-12 items-center justify-center border-l-4 border-[#050505] bg-[#B6FF00] text-[#050505] transition-colors hover:bg-[#050505] hover:text-[#B6FF00]"
                    >
                      <ArrowUpRight className="h-5 w-5 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
          )}
        </div>
      </section>

      {/* 3. INTERACTIVE DAILY SPLIT + WEEKLY CLASS TIMETABLE */}
      <section className="border-b-4 border-[#050505] bg-concrete-alt py-12 text-[#050505] lg:py-16">
        <div className="w-full space-y-10 px-4 sm:px-6 lg:space-y-12 lg:px-8">
          <WeeklyTimetableBlock mode="public" />

          <BruteReveal className="flex flex-wrap items-end justify-between gap-4 border-t-4 border-[#050505] pt-8 lg:pt-10">
            <div>
              <div className="font-condensed text-xs font-bold uppercase tracking-widest text-[#292929]">
                LIVE FLOOR BLOCKS
              </div>
              <h2 className="font-display text-3xl uppercase sm:text-4xl lg:text-5xl">ALL COACHED SESSIONS</h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {DAYS.map((day) => {
                const active = selectedDay === day
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`relative border-2 border-[#050505] px-3.5 py-1.5 font-condensed text-xs font-bold uppercase transition-colors ${
                      active
                        ? 'text-[#B6FF00]'
                        : 'bg-[#FFFFFF] text-[#050505] hover:-translate-y-0.5 hover:bg-[#B6FF00]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="services-session-day-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                        className="absolute inset-0 bg-[#050505]"
                      />
                    )}
                    <span className="relative z-10">{day}</span>
                  </button>
                )
              })}
            </div>
          </BruteReveal>

          <BruteReveal className="w-full min-w-0 overflow-x-auto border-4 border-[#050505] bg-[#FFFFFF] shadow-[6px_6px_0_#050505]">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b-4 border-[#050505] bg-[#050505] text-[#FFFFFF]">
                  <th className="px-5 py-3.5 font-condensed text-xs font-bold uppercase tracking-wider">DAY</th>
                  <th className="px-5 py-3.5 font-condensed text-xs font-bold uppercase tracking-wider">TIME</th>
                  <th className="px-5 py-3.5 font-condensed text-xs font-bold uppercase tracking-wider">PROGRAM</th>
                  <th className="px-5 py-3.5 font-condensed text-xs font-bold uppercase tracking-wider">COACH</th>
                  <th className="px-5 py-3.5 font-condensed text-xs font-bold uppercase tracking-wider">FLOOR ZONE</th>
                  <th className="px-5 py-3.5 font-condensed text-xs font-bold uppercase tracking-wider">INTENSITY</th>
                  <th className="px-5 py-3.5 text-right font-condensed text-xs font-bold uppercase tracking-wider">
                    ACTION
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-[#D6D6D2]">
                {filteredTimetable.map((row, idx) => (
                  <motion.tr
                    key={`${selectedDay}-${row.id}`}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.2), ease: EASE_INDUSTRIAL }}
                    className="border-l-4 border-l-transparent transition-colors hover:border-l-[#B6FF00] hover:bg-[#E7E7E4]"
                  >
                    <td className="px-5 py-3.5 font-display text-xl">{row.day}</td>
                    <td className="px-5 py-3.5 font-condensed text-sm font-bold">{row.time}</td>
                    <td className="px-5 py-3.5 font-display text-xl uppercase">{row.program}</td>
                    <td className="px-5 py-3.5 font-condensed text-sm font-bold">{row.coach}</td>
                    <td className="px-5 py-3.5 text-xs font-semibold uppercase text-[#292929]">
                      {row.zone}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={row.intensity} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {reservedIds.includes(row.id) ? (
                        <BruteButton
                          size="sm"
                          variant="black"
                          onClick={() => handleOpenBooking(row)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#B6FF00]" />
                          <span>RESERVED</span>
                        </BruteButton>
                      ) : (
                        <BruteButton
                          size="sm"
                          variant="lime"
                          onClick={() => handleOpenBooking(row)}
                        >
                          RESERVE SPOT
                        </BruteButton>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </BruteReveal>
        </div>
      </section>

      {/* 4. SERVICE DETAIL MODAL */}
      <BruteModal
        isOpen={Boolean(activeService)}
        title={activeService?.title || ''}
        subtitle={activeService ? `${activeService.category} • ${activeService.duration}` : ''}
        onClose={() => setActiveService(null)}
      >
        {activeService && (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-[#292929]">{activeService.summary}</p>
            <div className="border-2 border-[#050505] bg-[#FFFFFF] p-3.5">
              <div className="font-condensed text-xs font-bold uppercase text-[#292929]">
                SCHEDULE WINDOWS
              </div>
              <div className="mt-1 font-condensed text-sm font-bold uppercase text-[#050505]">
                {activeService.scheduleNote}
              </div>
            </div>
            <ul className="space-y-1.5">
              {activeService.features.map((feat) => (
                <li key={feat} className="flex items-center gap-2 text-sm font-medium text-[#050505]">
                  <Check className="h-4 w-4 shrink-0 stroke-[3]" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
            <div className="flex justify-end gap-3 border-t-2 border-[#050505] pt-4">
              <BruteButton variant="outlineDark" onClick={() => setActiveService(null)}>
                CLOSE
              </BruteButton>
              <BruteButton
                to="/contact"
                variant="lime"
                angled
                onClick={() => setActiveService(null)}
              >
                BOOK FREE ASSESSMENT
              </BruteButton>
            </div>
          </div>
        )}
      </BruteModal>

      {/* 5. SESSION SPOT RESERVATION MODAL */}
      <BruteModal
        isOpen={Boolean(bookingSession)}
        title={
          reservedPass
            ? `SPOT BOOKED: ${reservedPass.program}`
            : bookingSession
              ? `BOOK: ${bookingSession.program}`
              : ''
        }
        subtitle={
          bookingSession
            ? `${bookingSession.day} • ${bookingSession.time} • COACH ${bookingSession.coach}`
            : ''
        }
        onClose={() => {
          setReservedPass(null)
          setBookingErrors({})
          setBookingSession(null)
        }}
      >
        {bookingSession && reservedPass ? (
          <div className="space-y-4">
            <BookingConfirmationTicket
              badge="SESSION SPOT CONFIRMED"
              title={`Spot Booked for ${reservedPass.name}`}
              message={`Pass details sent to ${reservedPass.email}. Please arrive 10 minutes before your session begins.`}
              details={[
                { label: 'COACH & ZONE', value: `${reservedPass.coach} • ${reservedPass.zone}` },
                { label: 'SCHEDULE SLOT', value: `${reservedPass.day} ${reservedPass.time}`, highlight: true },
              ]}
            />

            <div className="flex justify-end pt-1">
              <BruteButton
                variant="black"
                size="sm"
                onClick={() => {
                  setReservedPass(null)
                  setBookingSession(null)
                }}
              >
                DONE
              </BruteButton>
            </div>
          </div>
        ) : (
          bookingSession && (
            <form onSubmit={handleReserveSubmit} noValidate className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-2 border-[#050505] bg-[#FFFFFF] px-3.5 py-2.5 text-xs font-bold uppercase text-[#050505]">
                <span>ZONE: {bookingSession.zone}</span>
                <StatusBadge status={bookingSession.intensity} />
              </div>

              <BruteInput
                id="reserve-full-name"
                label="Full Name"
                hint="Letters & spaces only (min 2 characters)"
                error={bookingErrors.name}
                value={bookingForm.name}
                onChange={(e) => {
                  setBookingForm((prev) => ({ ...prev, name: e.target.value }))
                  if (bookingErrors.name) setBookingErrors((prev) => ({ ...prev, name: '' }))
                }}
                placeholder="Aarav Sharma"
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <BruteInput
                  id="reserve-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  prefix="+91"
                  label="Phone Number"
                  hint="Enter 10-digit mobile number"
                  error={bookingErrors.phone}
                  value={bookingForm.phone}
                  onChange={(e) => {
                    setBookingForm((prev) => ({ ...prev, phone: sanitizeTenDigitPhone(e.target.value) }))
                    if (bookingErrors.phone) setBookingErrors((prev) => ({ ...prev, phone: '' }))
                  }}
                  placeholder="9811455290"
                />
                <BruteInput
                  id="reserve-email"
                  type="email"
                  label="Email Address"
                  hint="Booking pass will be sent here"
                  error={bookingErrors.email}
                  value={bookingForm.email}
                  onChange={(e) => {
                    setBookingForm((prev) => ({ ...prev, email: e.target.value }))
                    if (bookingErrors.email) setBookingErrors((prev) => ({ ...prev, email: '' }))
                  }}
                  placeholder="aarav@example.com"
                />
              </div>

              <BruteInput
                id="reserve-note"
                label="Goal / Experience (Optional)"
                maxLength={160}
                placeholder="Beginner / Strength focus / Any injury note"
                value={bookingForm.note}
                onChange={(e) => setBookingForm((prev) => ({ ...prev, note: e.target.value }))}
              />

              <div className="flex justify-end gap-3 border-t-2 border-[#050505] pt-4">
                <BruteButton
                  variant="outlineDark"
                  onClick={() => {
                    setReservedPass(null)
                    setBookingSession(null)
                  }}
                >
                  CANCEL
                </BruteButton>
                <BruteButton type="submit" variant="lime" angled>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>CONFIRM MY SPOT</span>
                </BruteButton>
              </div>
            </form>
          )
        )}
      </BruteModal>
    </div>
  )
}
