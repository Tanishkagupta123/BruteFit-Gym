import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Check, CheckCircle2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import trainerBenImg from '../../assets/images/trainer-ben.webp'
import trainerChrisImg from '../../assets/images/trainer-chris.webp'
import trainerMeeraImg from '../../assets/images/trainer-meera.webp'
import trainerRohanImg from '../../assets/images/trainer-rohan.webp'
import trainerVikramImg from '../../assets/images/trainer-vikram.webp'
import trainerZoeImg from '../../assets/images/trainer-zoe.webp'
import trainersHeroCoed from '../../assets/images/trainers-hero-coed.webp'
import BruteButton from '../../components/common/BruteButton'
import BruteModal from '../../components/common/BruteModal'
import { BruteHeroFrame, BruteKineticTicker, BruteReveal } from '../../components/common/MotionPrimitives'
import { BookingConfirmationTicket } from '../../components/common/StateViews'
import BruteInput from '../../components/forms/BruteInput'
import BruteSelect from '../../components/forms/BruteSelect'
import {
  TRAINER_EXPERTISE_PILLARS,
  TRAINERS_ROSTER,
} from '../../data/publicPagesData'
import { useAppContext } from '../../hooks/useAppContext'
import { formatIndianPhone, sanitizeTenDigitPhone, validateLeadFields } from '../../utils/formValidation'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'
import apiClient from '../../services/apiClient'

const TRAINER_IMAGES = {
  ben: trainerBenImg,
  zoe: trainerZoeImg,
  chris: trainerChrisImg,
  marcus: trainerVikramImg,
  elena: trainerMeeraImg,
  devon: trainerRohanImg,
}

const TRAINER_IMAGE_CLASSES = {
  ben: 'object-cover object-[50%_14%]',
  zoe: 'object-cover object-[50%_14%]',
  chris: 'object-cover object-[50%_14%]',
  elena: 'object-cover object-[50%_14%]',
  devon: 'object-cover object-[50%_26%]',
  marcus: 'object-cover object-[50%_14%]',
}

const CATEGORIES = ['ALL', 'STRENGTH', 'CONDITIONING', 'OLYMPIC', 'MOBILITY']

export default function TrainersPage() {
  const [filter, setFilter] = useState('ALL')
  const [trainers, setTrainers] = useState(TRAINERS_ROSTER)
  const [bookingCoach, setBookingCoach] = useState(null)
  const [bookedCoachPass, setBookedCoachPass] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState('')
  const [coachForm, setCoachForm] = useState({ name: '', phone: '', email: '' })
  const [coachErrors, setCoachErrors] = useState({})
  const { submitJoinEnquiry, pushToast } = useAppContext()

  useEffect(() => {
    apiClient.get('/public/trainers/').then(({ data }) => {
      if (Array.isArray(data)) setTrainers(data.map((trainer) => {
        const staticCoach = TRAINERS_ROSTER.find(
          (coach) => coach.name.trim().toUpperCase() === String(trainer.name || '').trim().toUpperCase(),
        )
        const fallbackSpec = [
          trainer.category,
          trainer.specialty,
        ].filter(Boolean).join(' • ').toUpperCase()
        return {
          ...trainer,
          ...staticCoach,
          name: trainer.name,
          role: trainer.specialty || staticCoach?.role,
          discipline: trainer.discipline || trainer.specialty || staticCoach?.discipline,
          category: trainer.category || staticCoach?.category,
          exp: trainer.experience || staticCoach?.exp,
          spec: staticCoach?.spec || fallbackSpec || 'CERTIFIED COACH',
          imageKey: trainer.image_key || staticCoach?.imageKey,
          nextSlots: trainer.booking_slots?.length ? trainer.booking_slots : (staticCoach?.nextSlots || []),
          bio: trainer.bio || staticCoach?.bio,
        }
      }))
    }).catch(() => {})
  }, [])

  const filteredTrainers = useMemo(() => {
    if (filter === 'ALL') return trainers
    return trainers.filter((t) => t.category === filter)
  }, [filter, trainers])

  const openBookingModal = (coach) => {
    setCoachErrors({})
    setBookedCoachPass(null)
    setBookingCoach(coach)
    setSelectedSlot(coach.nextSlots[0] || '')
  }

  const handleCoachBookingSubmit = async (e) => {
    e.preventDefault()
    if (!bookingCoach) return
    const nextErrors = validateLeadFields({
      name: coachForm.name,
      phone: coachForm.phone,
      email: coachForm.email,
    })
    if (Object.keys(nextErrors).length > 0) {
      setCoachErrors(nextErrors)
      return
    }
    try {
      const saved = await submitJoinEnquiry({
        name: coachForm.name,
        phone: formatIndianPhone(coachForm.phone),
        email: coachForm.email,
        interest: `1-on-1 Coaching with ${bookingCoach.name} (${selectedSlot})`,
        source: 'Trainers Roster Modal',
      })
      setBookedCoachPass({
        ...saved,
        coachName: bookingCoach.name,
        coachRole: bookingCoach.role,
        slot: selectedSlot,
      })
      setCoachForm({ name: '', phone: '', email: '' })
      setCoachErrors({})
    } catch (error) {
      pushToast(error.message || 'BOOKING COULD NOT BE SENT — PLEASE RETRY', 'dark')
    }
  }

  return (
    <div className="w-full min-w-0 overflow-x-clip bg-[#050505] text-[#FFFFFF]">
      {/* 1. HERO SECTION matching reference screenshot */}
      <section className="relative overflow-hidden border-b-4 border-[#050505] bg-[#050505]">
        <div className="mx-auto grid w-full grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-12 lg:px-8 lg:py-14">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: EASE_INDUSTRIAL }}
            className="space-y-5 lg:col-span-6"
          >
            <div className="inline-block border-2 border-[#B6FF00] px-3 py-1 font-condensed text-xs font-bold uppercase tracking-widest text-[#B6FF00]">
              03 / PERFORMANCE ROSTER
            </div>
            <h1 className="font-display text-5xl uppercase leading-[1.04] tracking-tight text-[#FFFFFF] sm:text-7xl lg:text-[88px]">
              OUR ELITE
              <br />
              <span className="text-[#B6FF00]">CREW.</span>
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-[#E7E7E4]">
              No gentle encouragement. Just uncompromising results. Work with proven specialists in powerlifting, Olympic mechanics, conditioning, and athletic rehab.
            </p>
            <div className="pt-2">
              <a
                href="#roster"
                className="brute-angle-both inline-flex items-center gap-2 bg-[#B6FF00] px-7 py-3.5 font-condensed text-sm font-bold uppercase tracking-wider text-[#050505] hover:bg-[#FFFFFF]"
              >
                <span aria-hidden="true" className="brute-gleam-pingpong brute-gleam-pingpong--light" />
                <span className="relative z-10">MEET THE TEAM</span>
                <ArrowRight className="relative z-10 h-4 w-4 stroke-[2.5]" />
              </a>
            </div>
          </motion.div>

          <BruteHeroFrame
            src={trainersHeroCoed}
            alt="Male and female coaches spotting athlete during deadlift"
            badgeLeft="CERTIFIED COACHING ROSTER"
            badgeRight="PRO SPECIALISTS"
            heightClass="h-[380px]"
            offset={20}
          />
        </div>

        {/* Filter Bar */}
        <div className="border-t-4 border-[#050505] bg-[#B6FF00] px-4 py-3.5 text-[#050505] sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full flex-wrap items-center justify-between gap-3 sm:gap-4">
            <span className="font-display text-xl uppercase sm:text-2xl">SPECIALTY FILTER:</span>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = filter === cat
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilter(cat)}
                    className={`relative border-2 border-[#050505] px-4 py-1.5 font-condensed text-xs font-bold uppercase tracking-wider transition-colors ${
                      active ? 'text-[#B6FF00]' : 'bg-[#FFFFFF] text-[#050505] hover:bg-[#E7E7E4]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="trainer-filter-pill"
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

      {/* 2. FORGED BY EXPERTS GRID */}
      <section id="roster" className="border-b-4 border-[#050505] bg-concrete py-12 text-[#050505] lg:py-16">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <BruteReveal className="mb-8 lg:mb-10">
            <h2 className="font-display text-4xl uppercase leading-[0.9] text-[#050505] sm:text-6xl lg:text-[68px]">
              FORGED BY EXPERTS.
            </h2>
            <p className="mt-3 max-w-2xl text-sm font-medium text-[#292929]">
              Our coaches don&apos;t just watch; they teach, push, and demand your absolute best. Every trainer here is a proven specialist in tearing down limits.
            </p>
          </BruteReveal>

          {filteredTrainers.length === 0 ? (
            <div className="border-4 border-[#050505] bg-[#FFFFFF] p-8 text-center shadow-[6px_6px_0_#050505]">
              <div className="font-display text-3xl uppercase">COACHING ROSTER UPDATING</div>
              <p className="mt-2 text-sm text-[#292929]">
                Our coaching schedule is currently being updated. Contact our front desk for 1-on-1 personal training availability.
              </p>
            </div>
          ) : (
          <motion.div layout className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filteredTrainers.map((coach, idx) => (
                <motion.article
                  key={coach.id}
                  layout
                  initial={{ opacity: 0, y: 24, scale: 0.95 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.4, delay: Math.min(idx * 0.08, 0.25), ease: EASE_INDUSTRIAL }}
                  whileHover={{ x: -3, y: -6 }}
                  className="group relative flex flex-col justify-between border-4 border-[#050505] bg-[#E7E7E4] shadow-[5px_5px_0_#050505] transition-shadow duration-200 hover:bg-[#FFFFFF] hover:shadow-[8px_8px_0_#B6FF00]"
                >
                  {/* Upper Card Split: Left Specs + Right 3D Cutout Portrait */}
                  <div className="relative grid min-h-[220px] grid-cols-12 overflow-hidden p-5 pb-3">
                    <div className="relative z-20 col-span-7 flex flex-col justify-between pr-2">
                      <div>
                        <h3 className="font-display text-3xl uppercase leading-none text-[#050505] sm:text-4xl lg:text-5xl">
                          {coach.name}
                        </h3>
                        <div className="mt-1 font-condensed text-xs font-bold uppercase tracking-wider text-[#050505]">
                          {coach.role}
                        </div>
                        <div className="font-condensed text-xs font-bold uppercase tracking-wider text-[#292929]">
                          {coach.discipline}
                        </div>
                      </div>

                      <ul className="mt-4 space-y-1">
                        <li className="flex items-center gap-1.5 font-condensed text-xs font-bold uppercase text-[#050505]">
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                          <span>{coach.exp}</span>
                        </li>
                        <li className="flex items-center gap-1.5 font-condensed text-xs font-bold uppercase text-[#050505]">
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                          <span>{coach.spec}</span>
                        </li>
                      </ul>
                    </div>

                    {/* Right Clean Framed Studio Portrait */}
                    <div className="relative col-span-5 flex items-stretch justify-end">
                      <div className="relative h-48 w-full overflow-hidden border-[3px] border-[#050505] bg-[radial-gradient(circle_at_50%_28%,#242424,#050505)] shadow-[4px_4px_0_#B6FF00] transition-colors duration-200 group-hover:border-[#B6FF00]">
                        <img
                          src={TRAINER_IMAGES[coach.imageKey]}
                          alt={`${coach.name} - ${coach.role}`}
                          className={`h-full w-full ${TRAINER_IMAGE_CLASSES[coach.imageKey] || 'object-cover object-top'} grayscale contrast-125 transition-all duration-500 ease-out group-hover:scale-105 group-hover:grayscale-0`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Bottom Bio + Corner Action */}
                  <div className="relative flex items-end justify-between border-t-4 border-[#050505] bg-[#D6D6D2] px-5 py-3.5 pr-14">
                    <p className="text-xs font-medium leading-snug text-[#050505]">{coach.bio}</p>
                    <button
                      type="button"
                      onClick={() => openBookingModal(coach)}
                      aria-label={`Book session with ${coach.name}`}
                      className="absolute bottom-0 right-0 flex h-full w-12 items-center justify-center border-l-4 border-[#050505] bg-[#B6FF00] text-[#050505] transition-colors hover:bg-[#050505] hover:text-[#B6FF00]"
                    >
                      <ArrowUpRight className="h-5 w-5 stroke-[2.5]" />
                    </button>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
          )}

          {/* 3. TRAINER EXPERTISE MARQUEE */}
          <BruteReveal className="mt-14 border-t-4 border-[#050505] pt-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-[#292929]">
                  COACHING STANDARDS // CONTINUOUS FEED
                </div>
                <div className="font-display text-3xl uppercase">TRAINER EXPERTISE</div>
              </div>
            </div>

            <div
              className="brute-marquee-viewport overflow-hidden border-4 border-[#050505] bg-[#FFFFFF] shadow-[5px_5px_0_#050505]"
              aria-label="Trainer expertise highlights"
            >
              <div className="brute-marquee-track">
                {[0, 1].map((loopCopy) => (
                  <div
                    key={loopCopy}
                    aria-hidden={loopCopy === 1 ? 'true' : undefined}
                    className="flex shrink-0 items-stretch"
                  >
                    {[...TRAINER_EXPERTISE_PILLARS, ...TRAINER_EXPERTISE_PILLARS].map((item, idx) => (
                      <div
                        key={`${loopCopy}-${item.title}-${idx}`}
                        className="flex min-w-[260px] shrink-0 items-center gap-4 border-r-4 border-[#050505] px-5 py-4 transition-colors duration-200 hover:bg-[#B6FF00] sm:min-w-[320px] sm:px-7 sm:py-5"
                      >
                        <span
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 border-2 border-[#050505] bg-[#B6FF00]"
                        />
                        <div>
                          <div className="font-display text-2xl uppercase leading-none text-[#050505] sm:text-4xl">
                            {item.title}
                          </div>
                          <div className="mt-1.5 font-condensed text-xs font-bold uppercase tracking-widest text-[#292929]">
                            {item.subtitle}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </BruteReveal>
        </div>
      </section>

      {/* 4. BOOK A COACH CTA BANNER */}
      <section className="bg-[#B6FF00] py-8 text-[#050505]">
        <div className="mx-auto flex w-full flex-col items-start justify-between gap-5 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <h2 className="font-display text-3xl uppercase leading-none sm:text-4xl lg:text-5xl">
            TRAIN WITH THE BEST. BOOK A SESSION NOW.
          </h2>
          <Link
            to="/contact"
            className="brute-angle-both inline-flex items-center gap-2 bg-[#050505] px-7 py-3.5 font-condensed text-sm font-bold uppercase tracking-wider text-[#B6FF00] hover:bg-[#FFFFFF] hover:text-[#050505]"
          >
            <span aria-hidden="true" className="brute-gleam-pingpong" />
            <span className="relative z-10">BOOK A COACH NOW</span>
            <ArrowRight className="relative z-10 h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* 1-on-1 Coaching Booking Modal */}
      <BruteModal
        isOpen={Boolean(bookingCoach)}
        title={
          bookedCoachPass
            ? `SESSION BOOKED: ${bookedCoachPass.coachName}`
            : bookingCoach
              ? `BOOK 1-ON-1 WITH ${bookingCoach.name}`
              : ''
        }
        subtitle={bookingCoach ? `${bookingCoach.role} • ${bookingCoach.discipline}` : ''}
        onClose={() => {
          setBookedCoachPass(null)
          setCoachErrors({})
          setBookingCoach(null)
        }}
      >
        {bookingCoach && bookedCoachPass ? (
          <div className="space-y-4">
            <BookingConfirmationTicket
              badge="1-ON-1 COACHING CONFIRMED"
              title={`Session Reserved for ${bookedCoachPass.name}`}
              message={`We'll reach out on ${bookedCoachPass.phone} and send session notes to ${bookedCoachPass.email}.`}
              details={[
                { label: 'COACH', value: `${bookedCoachPass.coachName} (${bookedCoachPass.coachRole})` },
                { label: 'BOOKED SLOT', value: bookedCoachPass.slot, highlight: true },
              ]}
            />
            <div className="flex justify-end pt-1">
              <BruteButton
                variant="black"
                size="sm"
                onClick={() => {
                  setBookedCoachPass(null)
                  setBookingCoach(null)
                }}
              >
                DONE
              </BruteButton>
            </div>
          </div>
        ) : (
          bookingCoach && (
            <form onSubmit={handleCoachBookingSubmit} noValidate className="space-y-4">
            <BruteInput
              id="coach-book-name"
              label="Your Full Name"
              hint="Letters & spaces only (min 2 characters)"
              error={coachErrors.name}
              value={coachForm.name}
              onChange={(e) => {
                setCoachForm((prev) => ({ ...prev, name: e.target.value }))
                if (coachErrors.name) setCoachErrors((prev) => ({ ...prev, name: '' }))
              }}
              placeholder="Aarav Mehta"
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <BruteInput
                id="coach-book-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                prefix="+91"
                label="Phone Number"
                hint="Enter 10-digit mobile number"
                error={coachErrors.phone}
                value={coachForm.phone}
                onChange={(e) => {
                  setCoachForm((prev) => ({ ...prev, phone: sanitizeTenDigitPhone(e.target.value) }))
                  if (coachErrors.phone) setCoachErrors((prev) => ({ ...prev, phone: '' }))
                }}
                placeholder="9876543210"
              />
              <BruteInput
                id="coach-book-email"
                type="email"
                label="Email Address"
                hint="Format: you@domain.com"
                error={coachErrors.email}
                value={coachForm.email}
                onChange={(e) => {
                  setCoachForm((prev) => ({ ...prev, email: e.target.value }))
                  if (coachErrors.email) setCoachErrors((prev) => ({ ...prev, email: '' }))
                }}
                placeholder="you@example.com"
              />
            </div>
            <BruteSelect
              id="coach-book-slot"
              label="Available Coach Slot"
              value={selectedSlot}
              onChange={(e) => setSelectedSlot(e.target.value)}
              options={bookingCoach.nextSlots}
            />
              <div className="flex justify-end gap-3 border-t-2 border-[#050505] pt-4">
                <BruteButton
                  variant="outlineDark"
                  onClick={() => {
                    setBookedCoachPass(null)
                    setBookingCoach(null)
                  }}
                >
                  CANCEL
                </BruteButton>
                <BruteButton type="submit" variant="lime" angled>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>CONFIRM BOOKING</span>
                </BruteButton>
              </div>
            </form>
          )
        )}
      </BruteModal>
    </div>
  )
}
