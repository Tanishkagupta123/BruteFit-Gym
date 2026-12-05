import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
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
      <div className="relative flex flex-col justify-between overflow-hidden border-b-4 border-[#050505] bg-[#050505] p-8 text-[#FFFFFF] lg:col-span-6 lg:border-b-0 lg:border-r-4">
        <img
          src={heroImage}
          alt={heroAlt}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55 grayscale contrast-125"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/35 to-[#050505]/65"
        />

        <div className="relative z-10">
          <Link to="/" className="font-display text-4xl leading-none tracking-tight text-[#FFFFFF]">
            BRUTE<span className="text-[#B6FF00]">|FIT</span>
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EASE_INDUSTRIAL }}
          className="relative z-10 mt-8 max-w-lg sm:mt-12 lg:mt-16"
        >
          <h2 className="font-display text-4xl uppercase leading-[0.92] text-[#FFFFFF] sm:text-6xl lg:text-7xl">
            {headlineTop}
            <br />
            <span className="inline-flex items-center gap-3 sm:gap-4">
              <span>{headlineBottom}</span>
              <ArrowRight className="h-8 w-8 stroke-[3] text-[#B6FF00] sm:h-12 sm:w-12" aria-hidden="true" />
            </span>
          </h2>
          {tagline && (
            <p className="mt-3 font-condensed text-lg font-bold uppercase tracking-wider text-[#E7E7E4]">
              {tagline}
            </p>
          )}
        </motion.div>
      </div>

      {/* RIGHT: Concrete White Auth Surface */}
      <div className="bg-concrete flex flex-col justify-between p-5 text-[#050505] sm:p-7 lg:col-span-6">
        <div className="flex justify-end">
          <Link
            to={backTo}
            className="inline-flex items-center gap-1.5 font-condensed text-sm font-bold uppercase tracking-wider text-[#050505] underline underline-offset-4 hover:bg-[#B6FF00] px-2 py-1"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{backLabel}</span>
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: EASE_INDUSTRIAL }}
          className="mx-auto my-3 w-full max-w-md"
        >
          {children}
        </motion.div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#050505]/20 pt-4 font-condensed text-[11px] font-bold uppercase tracking-widest text-[#292929]">
          <span>@BRUTEFIT • THE CAGE HEADQUARTERS</span>
          <span>© 2026 BRUTE|FIT. ALL RIGHTS RESERVED.</span>
        </div>
      </div>
    </div>
  )
}
