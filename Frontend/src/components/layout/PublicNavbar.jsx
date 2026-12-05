import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { Menu, Phone, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import logoCrest from '../../assets/images/logo-crest.png'
import { PUBLIC_NAV_LINKS } from '../../data/navigationData'
import { useAppContext } from '../../hooks/useAppContext'
import BruteButton from '../common/BruteButton'

export default function PublicNavbar() {
  const location = useLocation()
  const { openJoinModal, openCallModal } = useAppContext()
  const [mobileOpen, setMobileOpen] = useState(false)
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 24,
    restDelta: 0.001,
  })

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[#292929] bg-[#050505] text-[#FFFFFF]">
      <motion.div
        style={{ scaleX }}
        className="h-[3px] w-full origin-left bg-[#B6FF00]"
        aria-hidden="true"
      />
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:gap-6 lg:px-8 lg:py-4">
        <NavLink
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex shrink-0 items-center gap-2.5 transition-transform duration-200 hover:scale-[1.03] sm:gap-3"
        >
          <img
            src={logoCrest}
            alt="BRUTE FIT Emblem"
            className="h-9 w-auto object-contain sm:h-11"
          />
          <span className="font-display text-2xl leading-none tracking-tight text-[#FFFFFF] sm:text-3xl lg:text-4xl">
            BRUTE<span className="text-[#B6FF00]">|FIT</span>
          </span>
        </NavLink>

        {/* Desktop Nav + Actions */}
        <div className="hidden items-center gap-5 xl:gap-6 lg:flex">
          <nav aria-label="Main navigation" className="flex items-center gap-1 xl:gap-2">
            {PUBLIC_NAV_LINKS.map((item) => {
              const isActive =
                item.path === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.path)

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={`relative px-2 py-1 font-condensed text-xs font-bold uppercase tracking-wider transition-colors duration-200 xl:px-2.5 xl:text-sm ${
                    isActive
                      ? 'text-[#050505]'
                      : 'text-[#FFFFFF] hover:text-[#B6FF00]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 bg-[#B6FF00]"
                    />
                  )}
                  {item.label}
                </NavLink>
              )
            })}
          </nav>

          <div className="flex items-center gap-2.5 border-l-2 border-[#292929] pl-4 xl:gap-3 xl:pl-5">
            <button
              type="button"
              onClick={openCallModal}
              className="group inline-flex items-center gap-1.5 border-2 border-[#B6FF00] bg-[#050505] px-3 py-2 font-condensed text-xs font-bold uppercase tracking-wider text-[#B6FF00] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#B6FF00] hover:text-[#050505] xl:px-3.5"
            >
              <Phone className="h-3.5 w-3.5 stroke-[2.5] transition-transform duration-200 group-hover:rotate-12" />
              <span>CALL NOW</span>
            </button>

            <BruteButton
              onClick={() => openJoinModal('join')}
              variant="lime"
              size="sm"
              className="brute-angle-both px-5 py-2.5 text-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#FFFFFF] xl:px-6"
            >
              JOIN NOW
            </BruteButton>
          </div>
        </div>

        {/* Tablet & Mobile Right Controls */}
        <div className="flex items-center gap-2.5 lg:hidden">
          <BruteButton
            onClick={() => {
              setMobileOpen(false)
              openJoinModal('join')
            }}
            variant="lime"
            size="sm"
            className="brute-angle-both px-3.5 py-2 text-xs sm:px-5 sm:text-sm"
          >
            JOIN NOW
          </BruteButton>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center border-2 border-[#B6FF00] bg-[#050505] text-[#B6FF00] transition-colors hover:bg-[#B6FF00] hover:text-[#050505]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Tablet & Mobile Slide Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t-2 border-[#292929] bg-[#0B0B0B] lg:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="mx-auto grid max-w-[1440px] grid-cols-2 gap-2 px-4 py-4 sm:grid-cols-4 sm:px-6"
            >
              {PUBLIC_NAV_LINKS.map((item) => {
                const isActive =
                  item.path === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.path)

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={`border-2 px-3 py-2.5 text-center font-condensed text-sm font-bold uppercase tracking-wider transition-colors ${
                      isActive
                        ? 'border-[#B6FF00] bg-[#B6FF00] text-[#050505]'
                        : 'border-[#292929] bg-[#050505] text-[#FFFFFF] hover:border-[#B6FF00] hover:text-[#B6FF00]'
                    }`}
                  >
                    {item.label}
                  </NavLink>
                )
              })}
            </nav>

            <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-3 border-t border-[#292929] px-4 py-3 sm:px-6">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false)
                  openCallModal()
                }}
                className="flex flex-1 items-center justify-center gap-2 border-2 border-[#B6FF00] bg-[#050505] px-4 py-2.5 font-condensed text-xs font-bold uppercase tracking-wider text-[#B6FF00]"
              >
                <Phone className="h-3.5 w-3.5 stroke-[2.5]" />
                <span>CALL NOW</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false)
                  openJoinModal('join')
                }}
                className="flex flex-1 items-center justify-center border-2 border-[#B6FF00] bg-[#B6FF00] px-4 py-2.5 font-condensed text-xs font-bold uppercase tracking-wider text-[#050505]"
              >
                MEMBER PORTAL / JOIN
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
