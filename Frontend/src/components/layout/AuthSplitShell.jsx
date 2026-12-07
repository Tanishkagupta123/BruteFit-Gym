import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import logoCrestImg from '../../assets/images/logo-crest.webp'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'

export default function AuthSplitShell({
  heroImage,
  heroAlt,
  headlineTop,
  headlineBottom,
  tagline,
  backLabel = 'BACK TO WEBSITE',
  backTo = '/',
  children,
}) {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-12">
      {/* LEFT: Pure Black + Monochrome Action Photography */}
      <div className="relative flex flex-col justify-between overflow-hidden border-b-4 border-[#050505] bg-[#050505] p-6 text-[#FFFFFF] sm:p-8 lg:sticky lg:top-0 lg:col-span-6 lg:h-screen lg:border-b-0 lg:border-r-4 lg:p-10">
        <img
          src={heroImage}
          alt={heroAlt}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-60 grayscale contrast-125"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/50 to-[#050505]/70"
        />

        <div className="relative z-10 flex items-center justify-between gap-3">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <img src={logoCrestImg} alt="BRUTE FIT Crest" className="h-9 w-auto object-contain" />
            <span className="font-display text-3xl leading-none tracking-tight text-[#FFFFFF] sm:text-4xl">
              BRUTE<span className="text-[#B6FF00]">|FIT</span>
            </span>
          </Link>
          <span className="border border-[#B6FF00]/60 bg-[#050505]/80 px-2.5 py-1 font-condensed text-[11px] font-bold uppercase tracking-widest text-[#B6FF00]">
            OPERATIONS OS
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_INDUSTRIAL }}
          className="relative z-10 mt-10 max-w-lg lg:mt-auto"
        >
          <h2 className="font-display text-4xl uppercase leading-[0.94] text-[#FFFFFF] sm:text-5xl xl:text-[62px]">
            {headlineTop}
            <br />
            <span className="inline-flex items-center gap-3">
              <span>{headlineBottom}</span>
              <ArrowRight className="h-8 w-8 stroke-[3] text-[#B6FF00] xl:h-11 xl:w-11" aria-hidden="true" />
            </span>
          </h2>
          {tagline && (
            <p className="mt-2.5 font-condensed text-sm font-bold uppercase tracking-wider text-[#D6D6D2] sm:text-base">
              {tagline}
            </p>
          )}
        </motion.div>
      </div>

      {/* RIGHT: Clean Concrete Auth Surface */}
      <div className="bg-concrete flex min-h-screen flex-col justify-between px-5 py-5 text-[#050505] sm:px-8 sm:py-6 lg:col-span-6">
        <div className="flex justify-end">
          <Link
            to={backTo}
            className="inline-flex items-center gap-1.5 border border-[#050505]/20 bg-[#FFFFFF] px-3 py-1.5 font-condensed text-xs font-bold uppercase tracking-wider text-[#050505] transition-colors hover:border-[#050505] hover:bg-[#B6FF00]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{backLabel}</span>
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.06, ease: EASE_INDUSTRIAL }}
          className="mx-auto my-auto w-full max-w-[500px] py-4"
        >
          {children}
        </motion.div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#050505]/15 pt-3 font-condensed text-[11px] font-bold uppercase tracking-widest text-[#525252]">
          <span>@BRUTEFIT • THE CAGE HEADQUARTERS</span>
          <span>© 2026 BRUTE|FIT</span>
        </div>
      </div>
    </div>
  )
}
