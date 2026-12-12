import { motion } from 'framer-motion'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Minus,
  Phone,
  Plus,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import colorCardioRunnersImg from '../../assets/images/color-cardio-runners.webp'
import colorHeavyDumbbellsImg from '../../assets/images/color-heavy-dumbbells.webp'
import serviceColorCardioImg from '../../assets/images/service-color-cardio.webp'
import serviceColorStrengthImg from '../../assets/images/service-color-strength.webp'
import { BRUTEFIT_LOCATION_CONFIG } from '../../data/gymLocationConfig'
import { useAppContext } from '../../hooks/useAppContext'
import { formatIndianPhone, sanitizeTenDigitPhone, validateLeadFields } from '../../utils/formValidation'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'
import BruteButton from '../common/BruteButton'
import BruteModal from '../common/BruteModal'
import { BruteColorBox, BruteParallaxBox, BruteReveal } from '../common/MotionPrimitives'
import WeeklyTimetableBlock from '../common/WeeklyTimetableBlock'
import BruteInput from '../forms/BruteInput'

const PT_FEATURES = [
  'Expert Personal Coaching',
  'Correct Exercise Techniques',
  'Personalized Workout Plans',
]

const WORKOUT_CARDS = [
  {
    id: 'strength',
    title: 'STRENGTH TRAINING',
    tag: 'DUMBBELL & RACKS',
    image: colorHeavyDumbbellsImg,
    alt: 'Strength athlete gripping heavy cast-iron dumbbells beside commercial rack',
    pos: 'object-[50%_22%]',
  },
  {
    id: 'functional',
    title: 'FUNCTIONAL TRAINING',
    tag: 'CORE & CONDITIONING',
    image: serviceColorCardioImg,
    alt: 'Athletic Indian woman performing plank dumbbell renegade rows in conditioning zone',
    pos: 'object-[50%_25%]',
  },
  {
    id: 'cardio',
    title: 'CARDIO & CONDITIONING',
    tag: 'AIRRUNNER & HIIT',
    image: colorCardioRunnersImg,
    alt: 'Male and female athletes sprinting side by side on Assault Fitness AirRunner treadmills',
    pos: 'object-[50%_42%]',
  },
]

export default function TrainHardSection() {
  const [sessionModalOpen, setSessionModalOpen] = useState(false)
  const [mapZoom, setMapZoom] = useState(1)
  const [ptName, setPtName] = useState('')
  const [ptEmail, setPtEmail] = useState('')
  const [ptPhone, setPtPhone] = useState('')
  const [ptErrors, setPtErrors] = useState({})
  const [ptSubmitting, setPtSubmitting] = useState(false)
  const { pushToast, openCallModal, submitJoinEnquiry } = useAppContext()

  const handleDirections = () => {
    const url = BRUTEFIT_LOCATION_CONFIG.directionsUrl
    if (url && !url.startsWith('[')) {
      window.open(url, '_blank', 'noopener,noreferrer')
    } else {
      pushToast('SET ACTUAL DIRECTIONS URL IN src/data/gymLocationConfig.js')
    }
  }

  return (
    <section
      aria-labelledby="train-hard-heading"
      className="flex w-full min-w-0 flex-1 flex-col overflow-x-clip border-t-4 border-[#050505] bg-[#050505] text-[#FFFFFF]"
    >
      {/* SECTION HEADER + PART 1: PERSONAL TRAINING EXPERIENCE */}
      <div className="w-full px-4 py-12 sm:px-6 lg:px-10 lg:py-16 xl:px-14">
        <div className="group mb-10 flex items-stretch gap-5">
          <motion.span
            aria-hidden="true"
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: EASE_INDUSTRIAL }}
            className="w-1.5 shrink-0 origin-top bg-[#B6FF00] transition-all duration-200 group-hover:w-2.5"
          />
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.08, ease: EASE_INDUSTRIAL }}
          >
            <h2
              id="train-hard-heading"
              className="font-display text-5xl uppercase leading-[0.95] tracking-tight text-[#FFFFFF] transition-transform duration-200 group-hover:translate-x-1 sm:text-6xl lg:text-[68px]"
            >
              TRAIN HARD. <span className="text-[#B6FF00] transition-colors duration-200 group-hover:text-[#FFFFFF]">TRAIN SMART.</span>
            </h2>
            <p className="mt-2.5 text-base font-medium text-[#E7E7E4] transition-colors duration-200 group-hover:text-[#B6FF00] sm:text-lg">
              Expert Guidance. Serious Training. Real Results.
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* PART 1 LEFT: High-res PT dumbbell coaching photo */}
          <BruteReveal x={-24} y={20} className="relative lg:col-span-7">
            <div className="group relative overflow-hidden border-4 border-[#292929] bg-[#050505] shadow-[6px_6px_0_#B6FF00] transition-all duration-300 hover:-translate-y-1 hover:border-[#B6FF00] hover:shadow-[8px_8px_0_#FFFFFF]">
              <motion.div
                aria-hidden="true"
                initial={{ scaleX: 1 }}
                whileInView={{ scaleX: 0 }}
                viewport={{ once: true, amount: 0.02 }}
                transition={{ duration: 0.68, delay: 0.12, ease: EASE_INDUSTRIAL }}
                className="pointer-events-none absolute inset-0 z-20 origin-right bg-[#B6FF00]"
              />
              <BruteColorBox className="w-full">
                <BruteParallaxBox offset={18}>
                  <img
                    src={serviceColorStrengthImg}
                    alt="Indian coach guiding client on seated dumbbell shoulder press on sunlit training floor"
                    className="brute-color-img h-[340px] w-full object-cover object-[50%_18%] group-hover:scale-105 sm:h-[420px] lg:h-[460px]"
                  />
                </BruteParallaxBox>
              </BruteColorBox>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505]/80 via-transparent to-transparent"
              />
              <span className="absolute bottom-4 left-4 border-2 border-[#050505] bg-[#B6FF00] px-3 py-1 font-condensed text-xs font-bold uppercase tracking-widest text-[#050505] transition-all duration-200 group-hover:translate-x-1 group-hover:border-[#B6FF00] group-hover:bg-[#050505] group-hover:text-[#B6FF00]">
                1-ON-1 COACHING FLOOR
              </span>
            </div>
          </BruteReveal>

          {/* PART 1 RIGHT: Train With Experts */}
          <BruteReveal
            x={24}
            y={24}
            delay={0.08}
            className="group/card flex flex-col justify-between space-y-6 border-4 border-[#292929] bg-[#0B0B0B] p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#B6FF00] hover:shadow-[6px_6px_0_#B6FF00] sm:p-8 lg:col-span-5"
          >
            <div className="space-y-4">
              <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#B6FF00]">
                PERSONAL TRAINING EXPERIENCE
              </div>
              <h3 className="font-display text-4xl uppercase leading-[0.95] text-[#FFFFFF] transition-colors duration-200 group-hover/card:text-[#B6FF00] sm:text-5xl">
                TRAIN WITH EXPERTS
              </h3>
              <p className="text-sm leading-relaxed text-[#D6D6D2] transition-colors duration-200 group-hover/card:text-[#FFFFFF] sm:text-base">
                Get personalized guidance, proper technique and structured workouts designed to push your limits.
              </p>

              <ul className="space-y-2.5 border-t-2 border-[#292929] pt-5">
                {PT_FEATURES.map((feature, idx) => (
                  <motion.li
                    key={feature}
                    initial={{ opacity: 0, x: -18 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.4, delay: 0.14 + idx * 0.1, ease: EASE_INDUSTRIAL }}
                    className="group/item flex items-center gap-3 px-2 py-1 -mx-2 font-condensed text-base font-bold uppercase tracking-wide text-[#FFFFFF] transition-all duration-200 hover:translate-x-2 hover:bg-[#141414] hover:text-[#B6FF00]"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center bg-[#B6FF00] text-[#050505] transition-transform duration-200 group-hover/item:rotate-6 group-hover/item:scale-110 group-hover/item:bg-[#FFFFFF]">
                      <Check className="h-4 w-4 stroke-[3]" />
                    </span>
                    <span>{feature}</span>
                  </motion.li>
                ))}
              </ul>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setSessionModalOpen(true)}
                className="group/btn brute-angle-both inline-flex items-center justify-center gap-2 bg-[#B6FF00] px-7 py-4 font-condensed text-base font-bold uppercase tracking-wider text-[#050505] hover:bg-[#FFFFFF]"
              >
                <span aria-hidden="true" className="brute-gleam-pingpong brute-gleam-pingpong--light" />
                <span className="relative z-10">BOOK A FREE SESSION</span>
                <ArrowRight className="relative z-10 h-4 w-4 stroke-[2.5] transition-transform duration-200 group-hover/btn:translate-x-1" />
              </button>
            </div>
          </BruteReveal>
        </div>
      </div>

      {/* PART 2: EXPLORE YOUR TRAINING (CONCRETE WHITE) */}
      <div className="border-y-4 border-[#050505] bg-concrete pt-12 pb-10 text-[#050505] lg:pt-14 lg:pb-10">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14">
          <BruteReveal className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
                TRAINING DISCIPLINES
              </div>
              <h3 className="mt-1 font-display text-4xl uppercase leading-none text-[#050505] sm:text-5xl">
                EXPLORE YOUR TRAINING
              </h3>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 border-2 border-[#050505] bg-[#B6FF00] px-4 py-2 font-condensed text-xs font-bold uppercase tracking-wider text-[#050505] transition-colors hover:bg-[#050505] hover:text-[#B6FF00]"
            >
              <span>ALL PROGRAMS</span>
              <ArrowUpRight className="h-4 w-4 stroke-[2.5]" />
            </Link>
          </BruteReveal>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {WORKOUT_CARDS.map((card, idx) => (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 34, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.55, delay: idx * 0.11, ease: EASE_INDUSTRIAL }}
                whileHover={{ x: -3, y: -6 }}
                whileTap={{ scale: 0.985 }}
              >
                <Link
                  to="/services"
                  data-cursor="media"
                  className="group relative block h-80 overflow-hidden border-4 border-[#050505] bg-[#050505] shadow-[6px_6px_0_#050505] transition-shadow duration-200 hover:shadow-[9px_9px_0_#B6FF00] sm:h-96"
                >
                  <BruteColorBox className="relative h-full w-full">
                    <img
                      src={card.image}
                      alt={card.alt}
                      className={`brute-color-img h-full w-full object-cover ${card.pos || 'object-center'} group-hover:scale-110`}
                    />

                    {/* Dark Overlay (subdued at rest, pulls back cleanly on hover or mobile scroll to pop color) */}
                    <div
                      aria-hidden="true"
                      className="brute-color-overlay absolute inset-0 bg-gradient-to-t from-[#050505]/90 via-[#050505]/45 to-[#050505]/25 transition-opacity duration-500"
                    />
                  </BruteColorBox>

                  {/* Top Lime Tag */}
                  <span className="absolute left-4 top-4 border-2 border-[#050505] bg-[#B6FF00] px-2.5 py-0.5 font-condensed text-[11px] font-bold uppercase tracking-wider text-[#050505] transition-colors duration-200 group-hover:bg-[#050505] group-hover:text-[#B6FF00]">
                    {card.tag}
                  </span>

                  {/* Bottom Title + Small Lime Accent */}
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
                    <div>
                      <span
                        aria-hidden="true"
                        className="mb-2.5 block h-1 w-10 bg-[#B6FF00] transition-all duration-300 group-hover:w-20"
                      />
                      <h4 className="font-display text-3xl uppercase leading-none text-[#FFFFFF] transition-colors duration-200 group-hover:text-[#B6FF00] sm:text-4xl">
                        {card.title}
                      </h4>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-[#050505] bg-[#B6FF00] text-[#050505] transition-all duration-200 group-hover:rotate-12 group-hover:scale-110 group-hover:bg-[#FFFFFF]">
                      <ArrowUpRight className="h-4 w-4 stroke-[2.5]" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Interactive 7-Day Workout Split & Schedule ("Is Din Ye Karna Hai") */}
          <div className="mt-12 border-t-4 border-[#050505] pt-10">
            <WeeklyTimetableBlock mode="public" />
          </div>
        </div>
      </div>

      {/* PART 3: VISIT BRUTE FIT */}
      <div
        id="visit-brute-fit"
        className="w-full min-w-0 flex-1 overflow-x-clip bg-concrete-alt pt-10 pb-12 text-[#050505] lg:pt-10 lg:pb-14"
      >
        <div className="grid w-full grid-cols-1 items-stretch gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-10 xl:px-14">
          {/* LEFT: FIND YOUR GRIND */}
          <BruteReveal
            x={-24}
            y={20}
            className="group/visit flex flex-col justify-between space-y-6 border-4 border-[#050505] bg-[#0B0B0B] p-6 text-[#FFFFFF] shadow-[6px_6px_0_#050505] transition-all duration-200 hover:-translate-y-1 hover:shadow-[8px_8px_0_#B6FF00] sm:p-8 lg:col-span-5"
          >
            <div>
              <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#B6FF00]">
                VISIT BRUTE FIT
              </div>
              <h3 className="mt-1 font-display text-5xl uppercase leading-[0.9] text-[#FFFFFF] transition-colors duration-200 group-hover/visit:text-[#B6FF00]">
                FIND YOUR GRIND.
              </h3>

              <dl className="mt-6 space-y-3 border-t-2 border-[#292929] pt-5">
                <motion.a
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: 0.06, ease: EASE_INDUSTRIAL }}
                  href={BRUTEFIT_LOCATION_CONFIG.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/row flex items-start gap-3 border-l-2 border-transparent px-2 py-1.5 -mx-2 transition-all duration-200 hover:translate-x-1.5 hover:border-[#B6FF00] hover:bg-[#141414]"
                >
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#B6FF00] transition-transform duration-200 group-hover/row:scale-110" />
                  <div>
                    <dt className="font-condensed text-xs font-bold uppercase tracking-wider text-[#D6D6D2] transition-colors group-hover/row:text-[#B6FF00]">
                      Gym Address
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-[#FFFFFF] transition-colors group-hover/row:text-[#B6FF00]">
                      {BRUTEFIT_LOCATION_CONFIG.gymAddress}
                    </dd>
                  </div>
                </motion.a>

                <motion.div
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: 0.12, ease: EASE_INDUSTRIAL }}
                  className="group/row flex items-start gap-3 border-l-2 border-transparent px-2 py-1.5 -mx-2 transition-all duration-200 hover:translate-x-1.5 hover:border-[#B6FF00] hover:bg-[#141414]"
                >
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#B6FF00] transition-transform duration-200 group-hover/row:scale-110" />
                  <div>
                    <dt className="font-condensed text-xs font-bold uppercase tracking-wider text-[#D6D6D2] transition-colors group-hover/row:text-[#B6FF00]">
                      Opening Hours
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-[#FFFFFF] transition-colors group-hover/row:text-[#B6FF00]">
                      {BRUTEFIT_LOCATION_CONFIG.openingHours}
                    </dd>
                  </div>
                </motion.div>

                <motion.a
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: 0.18, ease: EASE_INDUSTRIAL }}
                  href={`tel:${BRUTEFIT_LOCATION_CONFIG.contactNumber.replaceAll(/\s+/g, '')}`}
                  className="group/row flex items-start gap-3 border-l-2 border-transparent px-2 py-1.5 -mx-2 transition-all duration-200 hover:translate-x-1.5 hover:border-[#B6FF00] hover:bg-[#141414]"
                >
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#B6FF00] transition-transform duration-200 group-hover/row:scale-110" />
                  <div>
                    <dt className="font-condensed text-xs font-bold uppercase tracking-wider text-[#D6D6D2] transition-colors group-hover/row:text-[#B6FF00]">
                      Contact Number
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-[#FFFFFF] transition-colors group-hover/row:text-[#B6FF00]">
                      {BRUTEFIT_LOCATION_CONFIG.contactNumber}
                    </dd>
                  </div>
                </motion.a>

                <motion.a
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: 0.24, ease: EASE_INDUSTRIAL }}
                  href={BRUTEFIT_LOCATION_CONFIG.emailComposeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/row flex items-start gap-3 border-l-2 border-transparent px-2 py-1.5 -mx-2 transition-all duration-200 hover:translate-x-1.5 hover:border-[#B6FF00] hover:bg-[#141414]"
                >
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#B6FF00] transition-transform duration-200 group-hover/row:scale-110" />
                  <div>
                    <dt className="font-condensed text-xs font-bold uppercase tracking-wider text-[#D6D6D2] transition-colors group-hover/row:text-[#B6FF00]">
                      Email
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-[#FFFFFF] transition-colors group-hover/row:text-[#B6FF00]">
                      {BRUTEFIT_LOCATION_CONFIG.emailAddress}
                    </dd>
                  </div>
                </motion.a>
              </dl>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={handleDirections}
                className="group/dir brute-angle-both inline-flex items-center justify-center gap-2 bg-[#B6FF00] px-5 py-3.5 font-condensed text-sm font-bold uppercase tracking-wider text-[#050505] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#FFFFFF]"
              >
                <span>GET DIRECTIONS</span>
                <ArrowUpRight className="h-4 w-4 stroke-[2.5] transition-transform duration-200 group-hover/dir:translate-x-0.5 group-hover/dir:-translate-y-0.5" />
              </button>

              <button
                type="button"
                onClick={openCallModal}
                className="group/call brute-angle-both brute-angle-outline-lime inline-flex items-center justify-center gap-2 px-5 py-3.5 font-condensed text-sm font-bold uppercase tracking-wider"
              >
                <Phone className="h-4 w-4 stroke-[2.5] transition-transform duration-200 group-hover/call:rotate-12" />
                <span>CALL NOW</span>
              </button>

              <Link
                to="/contact"
                className="brute-angle-both brute-angle-outline-white inline-flex items-center justify-center px-5 py-3.5 font-condensed text-sm font-bold uppercase tracking-wider"
              >
                CONTACT US
              </Link>
            </div>
          </BruteReveal>

          {/* RIGHT: Interactive Google Maps Embed Container */}
          <BruteReveal
            x={24}
            y={20}
            delay={0.08}
            className="group/map flex flex-col border-4 border-[#050505] bg-[#0B0B0B] text-[#FFFFFF] shadow-[6px_6px_0_#050505] transition-all duration-200 hover:-translate-y-1 hover:shadow-[8px_8px_0_#B6FF00] lg:col-span-7"
          >
            <div className="flex items-center justify-between border-b-2 border-[#292929] px-4 py-2.5 transition-colors duration-200 group-hover/map:border-[#B6FF00]">
              <span className="inline-flex items-center gap-2 font-condensed text-xs font-bold uppercase tracking-widest text-[#B6FF00]">
                <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#B6FF00] opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#B6FF00]" />
                </span>
                <span>BRUTE|FIT CLUB MAP</span>
              </span>
              <a
                href={BRUTEFIT_LOCATION_CONFIG.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-condensed text-[11px] font-bold uppercase text-[#D6D6D2] transition-colors duration-200 hover:text-[#B6FF00]"
              >
                {BRUTEFIT_LOCATION_CONFIG.gymAddress}
              </a>
            </div>

            <div className="relative h-[360px] flex-1 overflow-hidden bg-[#121212] sm:h-[400px]">
              {BRUTEFIT_LOCATION_CONFIG.googleMapsEmbedUrl ? (
                <iframe
                  title="BRUTE FIT Gym Location Map"
                  src={BRUTEFIT_LOCATION_CONFIG.googleMapsEmbedUrl}
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-[360px] w-full border-0 grayscale contrast-115 sm:h-[400px]"
                  allowFullScreen
                />
              ) : (
                <div className="relative flex h-full min-h-[340px] w-full items-center justify-center overflow-hidden bg-[#111111] sm:min-h-[380px]">
                  <svg
                    viewBox="0 0 700 400"
                    className="h-full w-full object-cover transition-transform duration-300"
                    style={{ transform: `scale(${mapZoom})` }}
                    aria-label="BRUTE FIT Headquarters Location Map"
                  >
                    <rect width="700" height="400" fill="#121212" />
                    <g stroke="#292929" strokeWidth="3">
                      <line x1="0" y1="70" x2="700" y2="115" />
                      <line x1="0" y1="185" x2="700" y2="150" />
                      <line x1="0" y1="305" x2="700" y2="270" />
                      <line x1="115" y1="0" x2="155" y2="400" />
                      <line x1="295" y1="0" x2="325" y2="400" />
                      <line x1="485" y1="0" x2="450" y2="400" />
                      <line x1="600" y1="0" x2="625" y2="400" />
                    </g>
                    <g stroke="#2F2F2F" strokeWidth="8">
                      <line x1="0" y1="135" x2="700" y2="225" />
                      <line x1="395" y1="0" x2="255" y2="400" />
                    </g>
                  </svg>

                  {/* Center Pin */}
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
                    <div className="flex h-12 w-12 items-center justify-center border-4 border-[#050505] bg-[#B6FF00] text-[#050505] shadow-[4px_4px_0_#050505]">
                      <MapPin className="h-6 w-6 stroke-[2.5]" />
                    </div>
                    <div className="mt-3 border-2 border-[#B6FF00] bg-[#050505]/95 px-4 py-2">
                      <div className="font-condensed text-xs font-bold uppercase tracking-widest text-[#B6FF00]">
                        GOOGLE MAPS EMBED SLOT
                      </div>
                      <div className="mt-0.5 text-xs text-[#E7E7E4]">
                        Add real embed URL in{' '}
                        <code className="text-[#B6FF00]">src/data/gymLocationConfig.js</code>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Zoom Controls */}
                  <div className="absolute bottom-3 right-3 flex flex-col border-2 border-[#292929] bg-[#050505]">
                    <button
                      type="button"
                      aria-label="Zoom in map"
                      onClick={() => setMapZoom((z) => Math.min(1.4, Number((z + 0.15).toFixed(2))))}
                      className="border-b border-[#292929] p-2 text-[#FFFFFF] hover:bg-[#B6FF00] hover:text-[#050505]"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Zoom out map"
                      onClick={() => setMapZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))}
                      className="p-2 text-[#FFFFFF] hover:bg-[#B6FF00] hover:text-[#050505]"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </BruteReveal>
        </div>
      </div>

      {/* Free Session Booking Modal */}
      <BruteModal
        isOpen={sessionModalOpen}
        title="BOOK A FREE SESSION"
        subtitle="1-ON-1 PERSONAL TRAINING TRIAL"
        onClose={() => {
          setPtErrors({})
          setSessionModalOpen(false)
        }}
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            const nextErrors = validateLeadFields({
              name: ptName,
              phone: ptPhone,
              email: ptEmail,
            })
            if (Object.keys(nextErrors).length > 0) {
              setPtErrors(nextErrors)
              return
            }
            setPtSubmitting(true)
            try {
              await submitJoinEnquiry({
                name: ptName,
                phone: formatIndianPhone(ptPhone),
                email: ptEmail,
                interest: 'Free 1-on-1 PT Session Trial',
                source: 'Train Hard Modal',
              })
              pushToast('FREE SESSION REQUESTED — COACH WILL CONFIRM SHORTLY')
              setPtName('')
              setPtEmail('')
              setPtPhone('')
              setPtErrors({})
              setSessionModalOpen(false)
            } catch (error) {
              pushToast(error.message || 'FREE SESSION BOOKING FAILED — PLEASE RETRY', 'dark')
            } finally {
              setPtSubmitting(false)
            }
          }}
          noValidate
          className="space-y-4"
        >
          <BruteInput
            id="free-pt-name"
            label="Full Name"
            hint="Letters & spaces only (min 2 characters)"
            error={ptErrors.name}
            value={ptName}
            onChange={(e) => {
              setPtName(e.target.value)
              if (ptErrors.name) setPtErrors((prev) => ({ ...prev, name: '' }))
            }}
            placeholder="Your Name"
          />
          <BruteInput
            id="free-pt-email"
            type="email"
            label="Email Address"
            hint="Format: you@domain.com"
            error={ptErrors.email}
            value={ptEmail}
            onChange={(e) => {
              setPtEmail(e.target.value)
              if (ptErrors.email) setPtErrors((prev) => ({ ...prev, email: '' }))
            }}
            placeholder="you@example.com"
          />
          <BruteInput
            id="free-pt-phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            prefix="+91"
            label="Phone Number"
            hint="Enter 10-digit mobile number"
            error={ptErrors.phone}
            value={ptPhone}
            onChange={(e) => {
              setPtPhone(sanitizeTenDigitPhone(e.target.value))
              if (ptErrors.phone) setPtErrors((prev) => ({ ...prev, phone: '' }))
            }}
            placeholder="9876543210"
          />
          <div className="flex justify-end gap-3 border-t-2 border-[#050505] pt-4">
            <BruteButton
              variant="outlineDark"
              onClick={() => {
                setPtErrors({})
                setSessionModalOpen(false)
              }}
            >
              CANCEL
            </BruteButton>
            <BruteButton type="submit" variant="lime" angled disabled={ptSubmitting}>
              <CheckCircle2 className="h-4 w-4" />
              <span>{ptSubmitting ? 'SENDING…' : 'CONFIRM FREE SESSION'}</span>
            </BruteButton>
          </div>
        </form>
      </BruteModal>
    </section>
  )
}
