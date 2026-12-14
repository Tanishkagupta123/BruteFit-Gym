import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import aboutWarehouseImg from '../../assets/images/about-warehouse.webp'
import colorAboutStoryImg from '../../assets/images/color-about-story.webp'
import {
  BruteClipReveal,
  BruteColorBox,
  BruteHeroFrame,
  BruteKineticTicker,
  BruteReveal,
  BruteStatStrip,
} from '../../components/common/MotionPrimitives'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'
import apiClient from '../../services/apiClient'
import {
  ABOUT_PILLARS,
  ABOUT_STATS,
  ABOUT_TIMELINE,
  FACILITY_ZONES,
} from '../../data/publicPagesData'

export default function AboutPage() {
  const [aboutText, setAboutText] = useState('')

  useEffect(() => {
    apiClient.get('/public/content/').then(({ data }) => {
      const page = data.find((item) => item.key === 'homepage')?.content
      if (page?.aboutText) setAboutText(page.aboutText)
    }).catch(() => {})
  }, [])

  return (
    <div className="w-full min-w-0 overflow-x-clip bg-[#050505] text-[#FFFFFF]">
      {/* 1. BLACK INDUSTRIAL HERO */}
      <section className="relative overflow-hidden border-b-4 border-[#050505] bg-[#050505]">
        <div className="mx-auto grid w-full grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-12 lg:px-8 lg:py-14">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1, ease: EASE_INDUSTRIAL }}
            className="space-y-5 lg:col-span-6"
          >
            <div className="inline-block border-2 border-[#B6FF00] px-3 py-1 font-condensed text-xs font-bold uppercase tracking-widest text-[#B6FF00]">
              01 / INSIDE THE CAGE HEADQUARTERS
            </div>
            <h1 className="font-display text-5xl uppercase leading-[1.04] tracking-tight text-[#FFFFFF] sm:text-6xl lg:text-[80px]">
              FORGED IN IRON.
              <br />
              <span className="text-[#B6FF00]">BUILT FOR GRIT.</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#E7E7E4]">
              BRUTE|FIT was created for lifters tired of neon fluff and watered-down fitness chains. We combine raw warehouse strength hardware with modern SaaS tracking so every rep, membership, and PR counts.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/trainers"
                className="brute-angle-both inline-flex items-center gap-2 bg-[#B6FF00] px-7 py-3.5 font-condensed text-sm font-bold uppercase tracking-wider text-[#050505] hover:bg-[#FFFFFF]"
              >
                <span aria-hidden="true" className="brute-gleam-pingpong brute-gleam-pingpong--light" />
                <span className="relative z-10">MEET OUR COACHES</span>
                <ArrowRight className="relative z-10 h-4 w-4 stroke-[2.5]" />
              </Link>
              <Link
                to="/services"
                className="brute-angle-both brute-angle-outline-white inline-flex items-center gap-2 px-7 py-3.5 font-condensed text-sm font-bold uppercase tracking-wider"
              >
                EXPLORE SERVICES
              </Link>
            </div>
          </motion.div>

          <BruteHeroFrame
            src={aboutWarehouseImg}
            alt="BRUTE FIT raw industrial warehouse gym floor"
            badgeLeft="THE CAGE HQ // WAREHOUSE"
            badgeRight="12,000+ SQ FT"
            heightClass="h-[380px]"
            offset={22}
          />
        </div>

        {/* Neon Acid Lime Strip with animated counters */}
        <BruteStatStrip items={ABOUT_STATS} />
        <BruteKineticTicker />
      </section>

      {/* 2. PHILOSOPHY & CORE PILLARS */}
      <section className="border-b-4 border-[#050505] bg-concrete py-12 text-[#050505] lg:py-16">
        <div className="mx-auto grid w-full grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
          <BruteReveal x={-36} className="flex flex-col justify-between gap-6 border-b-4 border-[#050505] pb-8 lg:col-span-5 lg:border-b-0 lg:border-r-4 lg:pb-0 lg:pr-8">
            <div>
              <BruteClipReveal>
                <h2 className="font-display text-4xl uppercase leading-[1.08] tracking-[0.02em] sm:text-[56px] sm:leading-[1.1] sm:tracking-[0.025em]">
                  NO GIMMICKS.
                  <br />
                  ONLY IRON.
                </h2>
              </BruteClipReveal>
              <p className="mt-4 text-sm leading-relaxed text-[#292929]">
                {aboutText || 'Every square meter of The Cage Headquarters is built around three non-negotiables: heavy calibrated hardware, expert barbell coaching, and frictionless club operations.'}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#292929]">
                Whether you are chasing a national powerlifting total or your first disciplined 90-day body transformation, the environment holds you accountable the moment you scan in.
              </p>
            </div>

            <div className="group relative overflow-hidden border-4 border-[#050505] bg-[#050505] shadow-[5px_5px_0_#050505] transition-shadow duration-200 hover:shadow-[8px_8px_0_#B6FF00]">
              <motion.div
                aria-hidden="true"
                initial={{ scaleX: 1 }}
                whileInView={{ scaleX: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, delay: 0.1, ease: EASE_INDUSTRIAL }}
                className="pointer-events-none absolute inset-0 z-10 origin-right bg-[#B6FF00]"
              />
              <BruteColorBox className="w-full">
                <img
                  src={colorAboutStoryImg}
                  alt="Indian coach guiding female athlete pulling heavy barbell deadlift on oak platform"
                  className="brute-color-img aspect-[16/10] w-full object-cover object-center group-hover:scale-105"
                />
              </BruteColorBox>
            </div>
          </BruteReveal>

          <div className="flex flex-col justify-between gap-6 lg:col-span-7">
            <BruteReveal>
              <div className="font-condensed text-xs font-bold uppercase tracking-widest text-[#292929]">
                OUR TRAINING CODE
              </div>
              <h2 className="mt-1 font-display text-3xl uppercase sm:text-4xl">THREE PILLARS OF BRUTE|FIT</h2>
            </BruteReveal>

            <div className="flex flex-1 flex-col justify-between gap-4 lg:gap-5">
              {ABOUT_PILLARS.map((pillar, idx) => (
                <motion.div
                  key={pillar.code}
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.48, delay: idx * 0.1, ease: EASE_INDUSTRIAL }}
                  whileHover={{ x: -3, y: -4 }}
                  className="group flex flex-1 items-start gap-5 border-4 border-[#050505] bg-[#FFFFFF] p-5 shadow-[5px_5px_0_#050505] transition-shadow duration-200 hover:shadow-[8px_8px_0_#B6FF00] lg:items-center"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center border-2 border-[#050505] bg-[#B6FF00] font-display text-2xl text-[#050505] transition-colors duration-200 group-hover:bg-[#050505] group-hover:text-[#B6FF00]">
                    {pillar.code}
                  </div>
                  <div>
                    <h3 className="font-display text-2xl uppercase text-[#050505]">{pillar.title}</h3>
                    <p className="mt-1 text-sm text-[#292929]">{pillar.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. FACILITY ZONES & EVOLUTION TIMELINE */}
      <section className="border-b-4 border-[#050505] bg-concrete-alt py-12 text-[#050505] lg:py-16">
        <div className="w-full space-y-12 px-4 sm:px-6 lg:space-y-14 lg:px-8">
          <div>
            <BruteReveal className="flex flex-wrap items-end justify-between gap-4 border-b-4 border-[#050505] pb-4">
              <div>
                <div className="font-condensed text-xs font-bold uppercase tracking-widest text-[#292929]">
                  12,000+ SQ FT FLOORPLAN
                </div>
                <h2 className="font-display text-3xl uppercase sm:text-4xl lg:text-5xl">SPECIALIZED TRAINING ZONES</h2>
              </div>
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 border-2 border-[#050505] bg-[#B6FF00] px-4 py-2 font-condensed text-xs font-bold uppercase tracking-wider text-[#050505] transition-colors hover:bg-[#FFFFFF]"
              >
                <span>VIEW PROGRAMS</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </BruteReveal>

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
              {FACILITY_ZONES.map((zone, idx) => (
                <motion.div
                  key={zone.id}
                  initial={{ opacity: 0, y: 24, scale: 0.97 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.09, ease: EASE_INDUSTRIAL }}
                  whileHover={{ x: -3, y: -4 }}
                  className="group border-4 border-[#050505] bg-[#E7E7E4] p-6 shadow-[5px_5px_0_#050505] transition-all duration-200 hover:bg-[#FFFFFF] hover:shadow-[8px_8px_0_#B6FF00]"
                >
                  <div className="flex items-center justify-between">
                    <span className="bg-[#050505] px-2.5 py-1 font-condensed text-xs font-bold uppercase text-[#B6FF00] transition-colors duration-200 group-hover:bg-[#B6FF00] group-hover:text-[#050505]">
                      {zone.tag}
                    </span>
                    <span className="font-condensed text-xs font-bold uppercase text-[#292929]">
                      {zone.spec}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-3xl uppercase">{zone.title}</h3>
                  <p className="mt-2 text-sm text-[#292929]">{zone.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Timeline */}
          <div>
            <BruteReveal>
              <h2 className="mb-5 font-display text-3xl uppercase sm:text-4xl">CLUB EVOLUTION</h2>
            </BruteReveal>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {ABOUT_TIMELINE.map((item, idx) => (
                <motion.div
                  key={item.year}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.1, ease: EASE_INDUSTRIAL }}
                  whileHover={{ x: -2, y: -5 }}
                  className="group border-4 border-[#050505] bg-[#FFFFFF] p-5 shadow-[4px_4px_0_#050505] transition-shadow duration-200 hover:shadow-[7px_7px_0_#B6FF00]"
                >
                  <div className="inline-flex items-center gap-2 bg-[#050505] px-3 py-1 font-display text-2xl text-[#B6FF00] transition-colors duration-200 group-hover:bg-[#B6FF00] group-hover:text-[#050505]">
                    <ShieldCheck className="h-4 w-4" />
                    <span>{item.year}</span>
                  </div>
                  <h3 className="mt-3 font-display text-2xl uppercase">{item.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#292929]">{item.detail}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. BOTTOM CALL TO ACTION */}
      <section className="bg-[#B6FF00] py-10 text-[#050505]">
        <BruteReveal className="mx-auto flex w-full flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <div className="font-condensed text-xs font-bold uppercase tracking-widest">
              NO EXCUSES • NO CONTRACT LOCK-INS
            </div>
            <h2 className="font-display text-4xl uppercase leading-none sm:text-5xl">
              STEP INSIDE THE IRON CAGE TODAY.
            </h2>
          </div>
          <Link
            to="/membership"
            className="brute-angle-both inline-flex items-center gap-2 bg-[#050505] px-8 py-4 font-condensed text-base font-bold uppercase tracking-wider text-[#B6FF00] hover:bg-[#FFFFFF] hover:text-[#050505]"
          >
            <span aria-hidden="true" className="brute-gleam-pingpong" />
            <span className="relative z-10">CHOOSE MEMBERSHIP</span>
            <ArrowRight className="relative z-10 h-5 w-5" />
          </Link>
        </BruteReveal>
      </section>
    </div>
  )
}
