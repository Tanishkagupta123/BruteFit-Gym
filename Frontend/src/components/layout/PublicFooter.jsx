import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Clock,
  Mail,
  MapPin,
  Phone,
  QrCode,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import aboutWarehouseImg from '../../assets/images/about-warehouse.webp'
import logoCrestImg from '../../assets/images/logo-crest.webp'
import { BRUTEFIT_LOCATION_CONFIG } from '../../data/gymLocationConfig'
import { useAppContext } from '../../hooks/useAppContext'
import BruteQrCode from '../common/BruteQrCode'

const CLUB_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Trainers', to: '/trainers' },
  { label: 'Membership', to: '/membership' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Contact', to: '/contact' },
]

const PROGRAM_LINKS = [
  { label: 'Strength & Conditioning', to: '/services' },
  { label: 'Cardio & HIIT', to: '/services' },
  { label: 'Personal Training', to: '/trainers' },
  { label: 'Membership Plans', to: '/membership' },
  { label: 'Gym Gallery', to: '/gallery' },
  { label: 'Book Free Trial', to: '/contact' },
]

function FacebookBrandIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.5v3h2.8v8h3.2z" />
    </svg>
  )
}

function InstagramBrandIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className={className}>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function XBrandIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

function LinkedinBrandIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.61 4.14 7.5 5.25 7.5C6.36 7.5 7.25 6.61 7.25 5.5C7.25 4.39 6.36 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.21 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
    </svg>
  )
}

function YoutubeBrandIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M21.58 7.19a2.51 2.51 0 0 0-1.77-1.77C18.25 5 12 5 12 5s-6.25 0-7.81.42a2.51 2.51 0 0 0-1.77 1.77C2 8.75 2 12 2 12s0 3.25.42 4.81a2.51 2.51 0 0 0 1.77 1.77C5.75 19 12 19 12 19s6.25 0 7.81-.42a2.51 2.51 0 0 0 1.77-1.77C22 15.25 22 12 22 12s0-3.25-.42-4.81ZM10 15V9l5.2 3-5.2 3Z" />
    </svg>
  )
}

const SOCIAL_LINKS = [
  { name: 'Facebook', Icon: FacebookBrandIcon, href: BRUTEFIT_LOCATION_CONFIG.directionsUrl },
  { name: 'Instagram', Icon: InstagramBrandIcon, href: BRUTEFIT_LOCATION_CONFIG.directionsUrl },
  { name: 'X', Icon: XBrandIcon, href: BRUTEFIT_LOCATION_CONFIG.directionsUrl },
  { name: 'LinkedIn', Icon: LinkedinBrandIcon, href: BRUTEFIT_LOCATION_CONFIG.directionsUrl },
  { name: 'YouTube', Icon: YoutubeBrandIcon, href: BRUTEFIT_LOCATION_CONFIG.directionsUrl },
]

export default function PublicFooter() {
  const { pushToast, openJoinModal, openCallModal } = useAppContext()
  const [newsletterEmail, setNewsletterEmail] = useState('')

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (!newsletterEmail.trim()) return
    pushToast('SUBSCRIBED — TRAINING DROPS & CLUB UPDATES SENT')
    setNewsletterEmail('')
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="relative overflow-hidden border-t-4 border-[#B6FF00] bg-[#0A0A0A] text-[#E7E7E4]">
      {/* Subtle monochrome warehouse depth backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <img
          src={aboutWarehouseImg}
          alt=""
          className="h-full w-full object-cover opacity-[0.08] grayscale contrast-125"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/85 via-[#090909]/92 to-[#050505]" />
      </div>

      <div className="relative z-10 w-full px-4 pt-12 pb-16 sm:px-6 lg:px-10 lg:pt-14 lg:pb-12 xl:px-14">
        <div className="grid grid-cols-1 gap-8 pb-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10 lg:pb-12">
          {/* Column 1: Brand + Newsletter */}
          <div className="flex min-w-0 flex-col justify-between gap-6 sm:col-span-2 lg:col-span-4">
            <div>
              <Link
                to="/"
                className="group inline-flex items-center gap-2.5 transition-transform duration-200 hover:scale-[1.03] sm:gap-3"
              >
                <img
                  src={logoCrestImg}
                  alt="BRUTE|FIT Emblem"
                  className="h-9 w-auto shrink-0 object-contain transition-transform duration-200 group-hover:scale-105 xl:h-11"
                />
                <span className="font-display text-3xl uppercase leading-none tracking-tight text-[#FFFFFF] xl:text-4xl">
                  BRUTE
                  <span className="text-[#B6FF00] transition-colors group-hover:text-[#FFFFFF]">
                    |FIT
                  </span>
                </span>
              </Link>

              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#D6D6D2]/80 transition-colors duration-200 hover:text-[#FFFFFF]">
                Industrial iron floors, calibrated strength equipment, and coach-led programming —
                unified under BRUTE|FIT OS.
              </p>

              {/* Circular Dark Social Icons matching sleek brand look */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                {SOCIAL_LINKS.map((social) => {
                  const IconComp = social.Icon
                  return (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`BRUTE|FIT on ${social.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-[#292929] bg-[#141414] text-[#FFFFFF] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B6FF00] hover:bg-[#B6FF00] hover:text-[#050505]"
                    >
                      <IconComp className="h-4 w-4" />
                    </a>
                  )
                })}
              </div>
            </div>

            <form onSubmit={handleSubscribe} className="max-w-sm">
              <label
                htmlFor="footer-dispatch-email"
                className="block font-condensed text-xs font-bold uppercase tracking-[0.2em] text-[#B6FF00] transition-colors duration-200 hover:text-[#FFFFFF]"
              >
                GET TRAINING DROPS &amp; FREE PASS
              </label>
              <div className="mt-2.5 flex border-2 border-[#292929] bg-[#050505] transition-colors duration-200 focus-within:border-[#B6FF00] hover:border-[#B6FF00]/75">
                <input
                  id="footer-dispatch-email"
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="ENTER YOUR EMAIL"
                  className="min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-xs font-semibold uppercase tracking-wide text-[#FFFFFF] placeholder:text-[#D6D6D2]/45 focus:outline-none"
                />
                <button
                  type="submit"
                  className="group inline-flex shrink-0 items-center gap-1.5 bg-[#B6FF00] px-4 py-2.5 font-condensed text-xs font-bold uppercase tracking-wider text-[#050505] transition-colors duration-200 hover:bg-[#FFFFFF]"
                >
                  <span>JOIN</span>
                  <ArrowRight className="h-3.5 w-3.5 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
                </button>
              </div>
            </form>
          </div>

          {/* Column 2: Explore */}
          <div className="min-w-0 lg:col-span-2">
            <h4 className="inline-block border-b-2 border-[#B6FF00] pb-1 font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#FFFFFF] transition-colors duration-200 hover:text-[#B6FF00]">
              THE CLUB
            </h4>
            <ul className="mt-4 space-y-2.5">
              {CLUB_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-1.5 font-condensed text-sm font-bold uppercase tracking-wider text-[#D6D6D2] transition-all duration-200 hover:translate-x-1.5 hover:text-[#B6FF00]"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Programs */}
          <div className="min-w-0 lg:col-span-2">
            <h4 className="inline-block border-b-2 border-[#B6FF00] pb-1 font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#FFFFFF] transition-colors duration-200 hover:text-[#B6FF00]">
              PROGRAMS
            </h4>
            <ul className="mt-4 space-y-2.5">
              {PROGRAM_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-1.5 font-condensed text-sm font-bold uppercase tracking-wider text-[#D6D6D2] transition-all duration-200 hover:translate-x-1.5 hover:text-[#B6FF00]"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Flagship HQ + Scannable Location QR */}
          <div className="flex min-w-0 flex-col justify-between gap-5 sm:col-span-2 lg:col-span-4">
            <div>
              <h4 className="inline-block border-b-2 border-[#B6FF00] pb-1 font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#FFFFFF] transition-colors duration-200 hover:text-[#B6FF00]">
                FLAGSHIP HQ &amp; SCAN LOCATION
              </h4>

              <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between lg:flex-col xl:flex-row">
                <div className="space-y-2.5 text-xs leading-relaxed text-[#D6D6D2]">
                  <a
                    href={BRUTEFIT_LOCATION_CONFIG.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start gap-2 font-semibold transition-all duration-200 hover:translate-x-1 hover:text-[#B6FF00]"
                  >
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B6FF00] transition-transform duration-200 group-hover:scale-110" />
                    <span>{BRUTEFIT_LOCATION_CONFIG.gymAddress}</span>
                  </a>

                  <p className="flex items-start gap-2 transition-colors duration-200 hover:text-[#FFFFFF]">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#B6FF00]" />
                    <span>{BRUTEFIT_LOCATION_CONFIG.openingHours}</span>
                  </p>

                  <a
                    href={`tel:${BRUTEFIT_LOCATION_CONFIG.contactNumber.replaceAll(/\s+/g, '')}`}
                    className="flex items-center gap-2 font-semibold transition-all duration-200 hover:translate-x-0.5 hover:text-[#B6FF00]"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-[#B6FF00]" />
                    <span>{BRUTEFIT_LOCATION_CONFIG.contactNumber}</span>
                  </a>

                  <a
                    href={BRUTEFIT_LOCATION_CONFIG.emailComposeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 font-semibold uppercase transition-all duration-200 hover:translate-x-0.5 hover:text-[#B6FF00]"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#B6FF00]" />
                    <span>{BRUTEFIT_LOCATION_CONFIG.emailAddress}</span>
                  </a>
                </div>

                {/* Scannable Phone Camera QR Code -> Opens Google Maps Location */}
                <a
                  href={BRUTEFIT_LOCATION_CONFIG.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Scan QR or click to open BRUTE|FIT location in Google Maps"
                  className="group shrink-0 self-start border-2 border-[#B6FF00] bg-[#121212] p-2 text-center shadow-[4px_4px_0_#B6FF00] transition-all duration-200 hover:-translate-y-1 hover:shadow-[6px_6px_0_#FFFFFF]"
                >
                  <div className="bg-[#FFFFFF] p-1">
                    <BruteQrCode
                      value={BRUTEFIT_LOCATION_CONFIG.directionsUrl}
                      size={92}
                      label="Scan with phone camera to open BRUTE|FIT gym directions in Google Maps"
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-center gap-1 font-condensed text-[10px] font-bold uppercase tracking-wider text-[#B6FF00] transition-colors group-hover:text-[#FFFFFF]">
                    <QrCode className="h-3 w-3" />
                    <span>SCAN LOCATION</span>
                  </div>
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-start gap-2.5 pt-1 lg:justify-end">
              <button
                type="button"
                onClick={openCallModal}
                className="group brute-angle-both brute-angle-outline-lime inline-flex h-10 items-center gap-1.5 px-4 font-condensed text-xs font-bold uppercase tracking-wider"
              >
                <Phone className="h-3.5 w-3.5 stroke-[2.5] transition-transform duration-200 group-hover:rotate-12" />
                <span>CALL NOW</span>
              </button>
              <button
                type="button"
                onClick={() => openJoinModal('register')}
                className="brute-angle-both group inline-flex h-10 items-center gap-1.5 bg-[#B6FF00] px-5 font-condensed text-xs font-bold uppercase tracking-wider text-[#050505] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#FFFFFF]"
              >
                <span>JOIN CLUB</span>
                <ArrowRight className="h-3.5 w-3.5 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Back-to-Top Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#292929] pt-5 pr-12 font-condensed text-[11px] font-bold uppercase tracking-widest text-[#D6D6D2]/75 sm:pr-14">
          <span className="transition-colors duration-200 hover:text-[#FFFFFF]">
            © 2026 BRUTE|FIT IRON WAREHOUSE. ALL RIGHTS RESERVED.
          </span>

          <div className="flex flex-wrap items-center gap-5">
            <Link
              to="/membership"
              className="underline-offset-4 transition-colors duration-200 hover:text-[#B6FF00] hover:underline"
            >
              MEMBERSHIP TERMS
            </Link>
            <Link
              to="/contact"
              className="underline-offset-4 transition-colors duration-200 hover:text-[#B6FF00] hover:underline"
            >
              PRIVACY &amp; SUPPORT
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="group inline-flex items-center gap-1.5 border border-[#292929] bg-[#050505] px-3 py-1.5 text-[#D6D6D2] transition-all duration-200 hover:border-[#B6FF00] hover:text-[#B6FF00]"
            >
              <span>TOP</span>
              <ArrowUp className="h-3 w-3 transition-transform duration-200 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
