import { animate, motion, useInView, useScroll, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'

export function BruteReveal({
  children,
  delay = 0,
  x = 0,
  y = 28,
  scale = 0.98,
  className = '',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x, y, scale }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.02 }}
      transition={{ duration: 0.6, delay, ease: EASE_INDUSTRIAL }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function BruteClipReveal({
  children,
  delay = 0,
  className = '',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -24 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.02 }}
      transition={{ duration: 0.55, delay, ease: EASE_INDUSTRIAL }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function BruteParallaxBox({ children, offset = 45, className = '' }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset])

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div style={{ y }} className="h-full w-full will-change-transform">
        {children}
      </motion.div>
    </div>
  )
}

export function BruteHeroFrame({
  src,
  alt,
  badgeLeft,
  badgeRight,
  heightClass = 'h-[240px] sm:h-[320px] lg:h-[380px]',
  offset = 22,
  className = 'lg:col-span-6',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 28 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.65, ease: EASE_INDUSTRIAL }}
      className={`group relative overflow-hidden border-4 border-[#292929] bg-[#050505] shadow-[8px_8px_0_#B6FF00] transition-colors duration-300 hover:border-[#B6FF00] ${className}`}
    >
      {/* Industrial shutter wipe curtain */}
      <motion.div
        aria-hidden="true"
        initial={{ scaleX: 1 }}
        animate={{ scaleX: 0 }}
        transition={{ duration: 0.72, delay: 0.14, ease: EASE_INDUSTRIAL }}
        className="pointer-events-none absolute inset-0 z-20 origin-right bg-[#B6FF00]"
      />

      <BruteParallaxBox offset={offset}>
        <motion.img
          src={src}
          alt={alt}
          initial={{ scale: 1.12 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.0, ease: EASE_INDUSTRIAL }}
          className={`${heightClass} w-full object-cover grayscale contrast-125 transition-all duration-700 ease-out group-hover:scale-105 group-hover:contrast-135`}
        />
      </BruteParallaxBox>

      {(badgeLeft || badgeRight) && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-center justify-between bg-gradient-to-t from-[#050505]/95 via-[#050505]/60 to-transparent px-5 py-4 opacity-90 transition-opacity duration-300 group-hover:opacity-100">
          {badgeLeft && (
            <span className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-[#B6FF00]">
              {badgeLeft}
            </span>
          )}
          {badgeRight && (
            <span className="border border-[#B6FF00] bg-[#050505]/80 px-2 py-0.5 font-condensed text-[11px] font-bold uppercase tracking-wider text-[#FFFFFF]">
              {badgeRight}
            </span>
          )}
        </div>
      )}
    </motion.div>
  )
}

export function BruteKineticTicker({
  items = [
    'RAW IRON',
    'NO EXCUSES',
    '12,000+ SQ FT',
    '24/7 ACCESS',
    'CALIBRATED STEEL',
    'ELITE COACHING',
    'BRUTE|FIT OS',
  ],
}) {
  const repeated = [...items, ...items, ...items]
  return (
    <div className="overflow-hidden border-b-4 border-[#050505] bg-[#050505] py-2 text-[#FFFFFF]">
      <motion.div
        animate={{ x: ['0%', '-33.333%'] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
        className="flex w-max items-center gap-6 whitespace-nowrap will-change-transform"
      >
        {repeated.map((label, idx) => (
          <div key={`${label}-${idx}`} className="flex items-center gap-6">
            <span className="font-condensed text-xs font-bold uppercase tracking-[0.25em] text-[#E7E7E4]">
              {label}
            </span>
            <span className="h-2 w-2 bg-[#B6FF00]" aria-hidden="true" />
          </div>
        ))}
      </motion.div>
    </div>
  )
}

export function BruteCountText({ text }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.1 })
  const skipCount = String(text).includes('/') || String(text).includes('EST.')
  const match = skipCount ? null : String(text).match(/^(.*?)(\d[\d,]*)(.*)$/)
  const [displayValue, setDisplayValue] = useState(text)

  useEffect(() => {
    if (!inView || !match) return undefined
    const prefix = match[1]
    const rawNum = Number(match[2].replace(/,/g, ''))
    const startNum = Math.max(1, Math.round(rawNum * 0.65))
    const suffix = match[3]
    const hasComma = match[2].includes(',')

    const controls = animate(startNum, rawNum, {
      duration: 0.9,
      ease: EASE_INDUSTRIAL,
      onUpdate: (latest) => {
        const rounded = Math.round(latest)
        const formatted = hasComma ? rounded.toLocaleString('en-US') : String(rounded)
        setDisplayValue(`${prefix}${formatted}${suffix}`)
      },
    })

    return () => controls.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, text])

  return <span ref={ref}>{displayValue}</span>
}

export function BruteColorBox({ children, className = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, {
    once: false,
    amount: 0.15,
    margin: '-28% 0px -28% 0px',
  })

  return (
    <div
      ref={ref}
      data-inview={inView ? 'true' : 'false'}
      className={`brute-color-card ${className}`}
    >
      {children}
    </div>
  )
}

export function BruteStatStrip({
  items,
  borderClassName = 'border-t-4 border-[#050505]',
}) {
  return (
    <div className={`${borderClassName} bg-[#B6FF00] text-[#050505]`}>
      <div className="grid w-full grid-cols-2 lg:grid-cols-4">
        {items.map((stat, idx) => (
          <motion.div
            key={stat}
            initial={{ opacity: 0, y: 16, scale: 0.92 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: 0.12 + idx * 0.08, ease: EASE_INDUSTRIAL }}
            className={`group/stat relative min-w-0 overflow-hidden border-[#050505] px-2 py-3 text-center font-display text-base leading-tight uppercase tracking-wide text-[#050505] sm:px-4 sm:py-3.5 sm:text-2xl lg:text-3xl ${
              idx % 2 === 0 ? 'border-r-2 sm:border-r-4' : ''
            } ${idx < 2 ? 'border-b-2 sm:border-b-4 lg:border-b-0' : ''} ${
              idx < items.length - 1 ? 'lg:border-r-4' : 'lg:border-r-0'
            }`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 origin-bottom scale-y-0 bg-[#050505] transition-transform duration-300 ease-out group-hover/stat:scale-y-100"
            />
            <span className="relative z-10 inline-block max-w-full whitespace-normal break-words transition-all duration-300 group-hover/stat:scale-105 group-hover/stat:text-[#B6FF00]">
              <BruteCountText text={stat} />
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
