import { motion, useScroll, useTransform } from 'framer-motion'
import {
  ArrowUpRight,
  BadgeDollarSign,
  Check,
  ChevronsRight,
  Dumbbell,
  Users,
  Weight,
} from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import colorBarbellPullImg from '../../assets/images/color-barbell-pull.webp'
import colorBattleRopesImg from '../../assets/images/color-battle-ropes.webp'
import colorIndianDumbbellsImg from '../../assets/images/color-indian-dumbbells.webp'
import colorSquatRackImg from '../../assets/images/color-squat-rack.webp'
import colorTurfRacksImg from '../../assets/images/color-turf-racks.webp'
import heroDeadliftImg from '../../assets/images/gritty-deadlift.webp'
import serviceColorMobilityImg from '../../assets/images/service-color-mobility.webp'
import trainerBenImg from '../../assets/images/trainer-ben.webp'
import trainerChrisImg from '../../assets/images/trainer-chris.webp'
import trainerZoeImg from '../../assets/images/trainer-zoe.webp'
import {
  BruteClipReveal,
  BruteKineticTicker,
  BruteReveal,
  BruteStatStrip,
} from '../../components/common/MotionPrimitives'
import TrainHardSection from '../../components/home/TrainHardSection'
import {
  FEATURED_SERVICES,
  HERO_STATS,
  HOME_TESTIMONIALS,
  WHY_CHOOSE_CARDS,
} from '../../data/publicHomeData'
import { useAppContext } from '../../hooks/useAppContext'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'

const WHY_ICONS = {
  Dumbbell,
  BadgeDollarSign,
  Weight,
  Users,
}

const ELITE_CREW = [
  { id: 'ben', name: 'ARJUN', role: 'STRENGTH COACH', image: trainerBenImg },
  { id: 'zoe', name: 'ANANYA', role: 'HIIT & MOBILITY', image: trainerZoeImg },
  { id: 'chris', name: 'KABIR', role: 'OLYMPIC LIFTING', image: trainerChrisImg },
]

export default function HomePage() {
  const { openJoinModal } = useAppContext()
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const heroImgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%'])
  const heroImgScale = useTransform(scrollYProgress, [0, 1], [1, 1.08])

  return (
    <div className="flex min-w-0 w-full flex-1 flex-col overflow-x-clip bg-[#050505] text-[#FFFFFF]">
      {/* 1. HERO SECTION */}
      <section ref={heroRef} className="relative overflow-hidden bg-[#050505]">
        {/* Right-anchored gritty deadlift photograph with scroll parallax */}
        <motion.div
          initial={{ opacity: 0, x: 40, scale: 1.06 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.95, ease: EASE_INDUSTRIAL }}
          style={{ y: heroImgY, scale: heroImgScale }}
          className="pointer-events-none absolute inset-y-0 right-0 w-full opacity-50 will-change-transform sm:opacity-70 lg:w-[68%] lg:opacity-100"
        >
          <img
            src={heroDeadliftImg}
            alt="Athlete deadlifting heavy barbell inside BRUTE FIT warehouse"
            className="h-full w-full object-cover object-[58%_15%] grayscale contrast-125"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 w-full bg-gradient-to-r from-[#050505]/95 via-[#050505]/65 to-[#050505]/25 lg:w-[42%] lg:from-[#050505] lg:via-[#050505]/45 lg:to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#050505]/80 to-transparent"
          />
        </motion.div>

        <div className="relative z-10 w-full px-4 py-14 sm:px-6 sm:py-20 lg:px-10 lg:py-28 xl:px-14">
          <div className="max-w-2xl">
            <h1 className="font-display text-5xl uppercase leading-[1.04] tracking-tight text-[#FFFFFF] sm:text-7xl lg:text-[88px]">
              <motion.span
                initial={{ opacity: 0, y: 36 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.08, ease: EASE_INDUSTRIAL }}
                className="block"
              >
                BUILT BY
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: 36 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.22, ease: EASE_INDUSTRIAL }}
                className="block"
              >
                DISCIPLINE.
              </motion.span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.28, ease: EASE_INDUSTRIAL }}
              className="mt-4 text-base font-medium text-[#E7E7E4] sm:mt-6 sm:text-lg"
            >
              No excuses. Just raw progress and elite coaching.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.38, ease: EASE_INDUSTRIAL }}
              className="mt-6 flex flex-wrap items-center gap-3 sm:mt-7 sm:gap-4"
            >
              <motion.div whileHover={{ y: -3, scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <button
                  type="button"
                  onClick={() => openJoinModal('register')}
                  className="brute-angle-both inline-flex items-center justify-center bg-[#B6FF00] px-7 py-3.5 font-condensed text-base font-bold uppercase tracking-wider text-[#050505] hover:bg-[#FFFFFF]"
                >
                  <span aria-hidden="true" className="brute-gleam-pingpong brute-gleam-pingpong--light" />
                  <span className="relative z-10">JOIN THE MOVEMENT</span>
                </button>
              </motion.div>

              <motion.div whileHover={{ y: -3, scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/membership"
                  className="brute-angle-both brute-angle-outline-white inline-flex items-center justify-center px-7 py-3.5 font-condensed text-base font-bold uppercase tracking-wider"
                >
                  EXPLORE MEMBERSHIPS
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* 2. NEON ACID LIME STATS STRIP */}
        <BruteStatStrip
          items={HERO_STATS}
          borderClassName="relative z-10 border-y-4 border-[#050505]"
        />

        {/* Live Continuous Kinetic Marquee Ribbon */}
        <BruteKineticTicker />
      </section>

      {/* 3. ASYMMETRICAL TWO-COLUMN CONCRETE BODY */}
      <section className="overflow-hidden border-b-4 border-[#050505] bg-concrete text-[#050505]">
        <div className="grid w-full grid-cols-1 lg:grid-cols-12">
          {/* LEFT COLUMN (5 cols on desktop) */}
          <div className="flex flex-col justify-between gap-8 border-b-4 border-[#050505] p-5 sm:gap-10 sm:p-6 lg:col-span-5 lg:border-b-0 lg:border-r-4 lg:p-8">
            {/* ABOUT THE GYM */}
            <BruteReveal x={-32} y={24} className="group/about grid grid-cols-1 items-start gap-5 sm:grid-cols-12">
              <div className="sm:col-span-6">
                <BruteClipReveal>
                  <h2 className="font-display text-4xl uppercase leading-[1.05] text-[#050505] transition-transform duration-200 group-hover/about:translate-x-1 sm:text-[52px]">
                    ABOUT
                    <br />
                    THE GYM
                  </h2>
                </BruteClipReveal>
                <p className="mt-3 text-xs leading-relaxed text-[#292929] transition-colors duration-200 group-hover/about:text-[#050505] sm:mt-4">
                  Raw training philosophy built on iron, grit, and measurable progression. Our warehouse floor strips away distractions so athletes focus purely on strength, conditioning, and relentless discipline.
                </p>
              </div>
              <motion.div
                whileHover={{ x: -3, y: -3 }}
                transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                className="overflow-hidden border-4 border-[#050505] bg-[#050505] shadow-[4px_4px_0_#050505] transition-shadow hover:shadow-[7px_7px_0_#B6FF00] sm:col-span-6"
              >
                <img
                  src={colorTurfRacksImg}
                  alt="Full-color BRUTE FIT strength and conditioning floor with hex dumbbells, battle ropes, and kettlebells"
                  className="h-52 w-full object-cover object-center grayscale-[75%] brightness-90 contrast-110 transition-all duration-500 ease-out hover:scale-110 hover:grayscale-0 hover:brightness-105 hover:contrast-110 hover:saturate-125"
                />
              </motion.div>
            </BruteReveal>

            {/* WHY CHOOSE US */}
            <div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                <BruteClipReveal className="col-span-2 flex items-center sm:col-span-1">
                  <h2 className="font-display text-4xl uppercase leading-[1.04] text-[#050505] sm:text-[48px]">
                    WHY
                    <br className="hidden sm:inline" />{' '}
                    CHOOSE
                    <br className="hidden sm:inline" />{' '}
                    US
                  </h2>
                </BruteClipReveal>

                {WHY_CHOOSE_CARDS.map((card, idx) => {
                  const IconComp = WHY_ICONS[card.icon] || Dumbbell
                  return (
                    <motion.div
                      key={card.id}
                      initial={{ opacity: 0, y: 28, scale: 0.92 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.48, delay: idx * 0.09, ease: EASE_INDUSTRIAL }}
                      whileHover={{ x: -4, y: -5 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <Link
                        to="/about"
                        className="group relative flex min-h-[128px] flex-col justify-between gap-3 overflow-hidden border-[3px] border-[#050505] bg-[#E7E7E4] p-3.5 pr-9 shadow-[4px_4px_0_#050505] transition-all duration-200 hover:bg-[#FFFFFF] hover:shadow-[7px_7px_0_#B6FF00] sm:min-h-[146px] sm:p-4 sm:pr-10"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-0 left-0 w-1.5 origin-top scale-y-0 bg-[#B6FF00] transition-transform duration-300 group-hover:scale-y-100"
                        />
                        <IconComp className="mx-auto mt-1 h-8 w-8 stroke-[2.2] text-[#050505] transition-transform duration-300 group-hover:scale-125 group-hover:-rotate-6 sm:h-9 sm:w-9" />
                        <div className="font-display text-lg uppercase leading-[1.06] text-[#050505] sm:text-[19px]">
                          {card.title}
                        </div>
                        <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center bg-[#050505] text-[#B6FF00] transition-all duration-200 group-hover:h-8 group-hover:w-8 group-hover:bg-[#B6FF00] group-hover:text-[#050505]">
                          <ArrowUpRight className="h-4 w-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </Link>
                    </motion.div>
                  )
                })}
              </div>
            </div>

            {/* OUR ELITE CREW */}
            <div>
              <BruteClipReveal>
                <h2 className="mb-4 font-display text-[36px] uppercase leading-none text-[#050505]">
                  OUR ELITE CREW
                </h2>
              </BruteClipReveal>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {ELITE_CREW.map((coach, idx) => (
                  <motion.div
                    key={coach.id}
                    initial={{ opacity: 0, y: 32, scale: 0.94 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.5, delay: idx * 0.1, ease: EASE_INDUSTRIAL }}
                    whileHover={{ x: -3, y: -5 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <Link
                      to="/trainers"
                      className="group relative flex h-[360px] flex-col justify-end overflow-hidden border-[3px] border-[#050505] bg-[#D6D6D2] shadow-[4px_4px_0_#050505] transition-shadow duration-200 hover:shadow-[7px_7px_0_#B6FF00] sm:h-[238px]"
                    >
                      {/* Clean framed dark concrete studio coach portrait */}
                      <div className="pointer-events-none absolute inset-x-0 top-0 bottom-10 z-10 overflow-hidden border-b-[3px] border-[#050505] bg-[#0B0B0B]">
                        <img
                          src={coach.image}
                          alt={`${coach.name} - ${coach.role}`}
                          className="h-full w-full object-cover object-[50%_15%] grayscale contrast-125 transition-all duration-500 ease-out group-hover:scale-108 group-hover:grayscale-0"
                        />
                      </div>

                      {/* Overlapping concrete nameplate + angled lime >> chevron matching reference */}
                      <div className="relative z-20 flex items-end justify-between">
                        <div className="bg-[#D6D6D2] px-2.5 pt-1.5 pb-2 pr-4">
                          <div className="font-display text-[26px] uppercase leading-none text-[#050505] transition-colors duration-200 group-hover:text-[#050505]">
                            {coach.name}
                          </div>
                          <div className="font-condensed text-[10px] font-bold uppercase tracking-wider text-[#292929]">
                            {coach.role}
                          </div>
                        </div>
                        <div
                          className="flex h-10 w-12 items-center justify-center bg-[#B6FF00] pl-2 text-[#050505] transition-colors duration-200 group-hover:bg-[#050505] group-hover:text-[#B6FF00]"
                          style={{ clipPath: 'polygon(14px 0, 100% 0, 100% 100%, 0 100%)' }}
                        >
                          <ChevronsRight className="h-4 w-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (7 cols on desktop) */}
          <div className="flex flex-col justify-between gap-8 bg-concrete-alt p-5 sm:p-6 lg:col-span-7 lg:p-8">
            {/* FEATURED SERVICES */}
            <div>
              <BruteClipReveal>
                <h2 className="mb-4 font-display text-[32px] uppercase leading-none text-[#050505]">
                  FEATURED SERVICES
                </h2>
              </BruteClipReveal>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                {FEATURED_SERVICES.map((service, idx) => (
                  <motion.div
                    key={service.id}
                    initial={{ opacity: 0, y: 28, scale: 0.94 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.5, delay: idx * 0.1, ease: EASE_INDUSTRIAL }}
                    whileHover={{ x: -4, y: -6 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Link
                      to="/services"
                      className="group relative flex h-full flex-col justify-between overflow-hidden border-[3px] border-[#050505] bg-[#E7E7E4] p-4 pb-10 shadow-[4px_4px_0_#050505] transition-all duration-200 hover:bg-[#FFFFFF] hover:shadow-[8px_8px_0_#B6FF00]"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-2 origin-left scale-x-0 bg-[#B6FF00] transition-transform duration-300 ease-out group-hover:scale-x-100"
                      />
                      <div>
                        <h3 className="font-display text-[22px] uppercase leading-[0.95] text-[#050505]">
                          {service.title}
                        </h3>
                        <ul className="mt-3 space-y-1.5">
                          {service.items.map((item) => (
                            <li
                              key={item}
                              className="flex items-center gap-1.5 font-condensed text-[11px] font-bold uppercase tracking-wide text-[#292929] transition-transform duration-200 group-hover:translate-x-1.5"
                            >
                              <Check className="h-3 w-3 shrink-0 stroke-[3] text-[#050505]" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <span className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center border-l-[3px] border-t-[3px] border-[#050505] bg-[#B6FF00] text-[#050505] transition-all duration-200 group-hover:h-10 group-hover:w-10">
                        <ArrowUpRight className="h-4 w-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* GALLERY MOSAIC */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <BruteClipReveal>
                  <h2 className="font-display text-[32px] uppercase leading-none text-[#050505]">
                    GALLERY
                  </h2>
                </BruteClipReveal>
                <Link
                  to="/gallery"
                  className="px-1 font-condensed text-xs font-bold uppercase tracking-wider text-[#050505] underline underline-offset-4 transition-colors duration-200 hover:bg-[#B6FF00]"
                >
                  VIEW ALL PHOTOS →
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:h-[280px] sm:grid-cols-12 sm:grid-rows-2">
                {[
                  {
                    src: colorIndianDumbbellsImg,
                    alt: 'Indian fitness athlete curling heavy hex dumbbells on commercial gym rack floor',
                    tag: 'STRENGTH FLOOR',
                    span: 'col-span-2 h-44 sm:h-auto sm:col-span-5 sm:row-span-2',
                    pos: 'object-[50%_15%]',
                  },
                  {
                    src: colorSquatRackImg,
                    alt: 'Athlete performing heavy barbell back squat inside steel power cage',
                    tag: 'POWER RACKS',
                    span: 'col-span-1 h-32 sm:h-auto sm:col-span-4',
                    pos: 'object-[50%_20%]',
                  },
                  {
                    src: colorBattleRopesImg,
                    alt: 'Athlete executing high-output battle ropes conditioning intervals',
                    tag: 'METCON ENGINE',
                    span: 'col-span-1 h-32 sm:h-auto sm:col-span-3',
                    pos: 'object-[35%_25%]',
                  },
                  {
                    src: colorBarbellPullImg,
                    alt: 'Athlete gripping heavy competition barbell plates for deadlift',
                    tag: 'OLYMPIC LIFTING',
                    span: 'col-span-1 h-32 sm:h-auto sm:col-span-3',
                    pos: 'object-center',
                  },
                  {
                    src: serviceColorMobilityImg,
                    alt: 'Indian instructor leading group core mobility and stretching session',
                    tag: 'MOBILITY LAB',
                    span: 'col-span-1 h-32 sm:h-auto sm:col-span-4',
                    pos: 'object-[50%_18%]',
                  },
                ].map((photo, idx) => (
                  <motion.div
                    key={photo.tag}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.45, delay: idx * 0.07, ease: EASE_INDUSTRIAL }}
                    whileHover={{ x: -3, y: -3 }}
                    className={photo.span}
                  >
                    <Link
                      to="/gallery"
                      data-cursor="media"
                      className="group relative block h-full w-full overflow-hidden border-[3px] border-[#050505] bg-[#050505] shadow-[3px_3px_0_#050505] transition-all duration-200 hover:shadow-[6px_6px_0_#B6FF00]"
                    >
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        className={`h-full w-full object-cover ${photo.pos} grayscale-[75%] brightness-90 contrast-110 transition-all duration-500 ease-out group-hover:scale-110 group-hover:grayscale-0 group-hover:brightness-105 group-hover:contrast-110 group-hover:saturate-125`}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 border-2 border-[#B6FF00] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                      />
                      <span className="pointer-events-none absolute bottom-2 left-2 translate-y-3 bg-[#050505] px-2 py-0.5 font-condensed text-[10px] font-bold uppercase tracking-wider text-[#B6FF00] opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
                        {photo.tag}
                      </span>
                      <span className="pointer-events-none absolute top-2 right-2 flex h-6 w-6 -translate-y-2 translate-x-2 items-center justify-center bg-[#B6FF00] text-[#050505] opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100">
                        <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.5]" />
                      </span>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* TESTIMONIALS + GET STARTED CTA */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {HOME_TESTIMONIALS.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.45, delay: idx * 0.08, ease: EASE_INDUSTRIAL }}
                  whileHover={{ x: -2, y: -4 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Link
                    to={item.to}
                    className="group flex h-full flex-col justify-between border-[3px] border-[#050505] bg-[#E7E7E4] p-3.5 shadow-[4px_4px_0_#050505] transition-all duration-200 hover:bg-[#FFFFFF] hover:shadow-[6px_6px_0_#B6FF00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#050505]"
                  >
                    <div className="font-display text-lg leading-none text-[#050505]">“</div>
                    <p className="my-1 font-condensed text-[11px] font-bold uppercase leading-snug text-[#050505]">
                      {item.quote}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-[#050505]/20 pt-1.5">
                      <span className="inline-flex items-center gap-1 bg-[#050505] px-2 py-0.5 font-condensed text-[10px] font-bold uppercase tracking-wider text-[#B6FF00] transition-colors duration-200 group-hover:bg-[#B6FF00] group-hover:text-[#050505]">
                        <span>{item.linkLabel}</span>
                        <ArrowUpRight className="h-3 w-3 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                      <span className="font-display text-lg leading-none text-[#050505]">”</span>
                    </div>
                  </Link>
                </motion.div>
              ))}

              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: 0.15, ease: EASE_INDUSTRIAL }}
                whileHover={{ x: -3, y: -4 }}
                whileTap={{ scale: 0.98 }}
                className="sm:col-span-2"
              >
                <button
                  type="button"
                  onClick={() => openJoinModal('register')}
                  className="group relative flex h-full w-full items-center justify-center overflow-hidden border-[4px] border-[#050505] bg-[#050505] px-6 py-5 shadow-[5px_5px_0_#050505] transition-all duration-200 hover:bg-[#B6FF00] hover:shadow-[8px_8px_0_#050505]"
                >
                  <span aria-hidden="true" className="brute-gleam-pingpong" />
                  <span className="relative z-10 font-display text-4xl uppercase leading-none tracking-wide text-[#B6FF00] transition-transform duration-200 group-hover:scale-105 group-hover:text-[#050505] sm:text-5xl lg:text-[56px]">
                    GET STARTED
                  </span>
                </button>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. NEW SECTION IMMEDIATELY ABOVE FOOTER: TRAIN HARD. TRAIN SMART. */}
      <TrainHardSection />
    </div>
  )
}
