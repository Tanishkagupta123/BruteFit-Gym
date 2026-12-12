import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import heroDeadliftImg from '../../assets/images/gritty-deadlift.webp'
import { FieldError } from '../../components/forms/BruteInput'
import AuthSplitShell from '../../components/layout/AuthSplitShell'
import { useAppContext } from '../../hooks/useAppContext'
import { useToast } from '../../hooks/useToast'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAdminAuthenticated, loginAdmin } = useAppContext()
  const { pushToast } = useToast()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [authError, setAuthError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const redirectTo = location.state?.from || '/gym-admin'

  if (isAdminAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    if (!identifier.trim() || !password) {
      setAuthError('Please enter both admin email/phone and password.')
      return
    }
    setIsSubmitting(true)
    const res = await loginAdmin({ identifier, password })
    setIsSubmitting(false)
    if (!res.ok) {
      setAuthError(res.error)
      return
    }
    setAuthError('')
    pushToast('ADMIN ACCESS VERIFIED — WELCOME TO THE CONSOLE')
    navigate(redirectTo, { replace: true })
  }

  return (
    <AuthSplitShell
      heroImage={heroDeadliftImg}
      heroAlt="Athlete deadlifting in dark gym"
      headlineTop="CLUB ADMIN"
      headlineBottom="CONSOLE."
      tagline="PRIVATE OPERATIONS GATEWAY — AUTHORIZED STAFF ONLY."
    >
      <div className="border-[3px] border-[#050505] bg-[#FFFFFF] p-6 shadow-[8px_8px_0_#050505] sm:p-7">
        <div className="border-b-2 border-[#E4E4E7] pb-4">
          <div className="inline-flex items-center gap-1.5 bg-[#050505] px-2.5 py-1 font-condensed text-[11px] font-bold uppercase tracking-widest text-[#B6FF00]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>PRIVATE STAFF CONSOLE</span>
          </div>
          <h1 className="mt-3 font-display text-4xl uppercase leading-none text-[#050505] sm:text-[42px]">
            ADMIN CONSOLE LOGIN
          </h1>
          <p className="mt-1 text-xs font-medium text-[#525252]">
            Sign in to manage members, enquiries, classes &amp; club revenue.
          </p>
        </div>

        <form onSubmit={handleLogin} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="login-identifier"
              className="block font-condensed text-xs font-bold uppercase tracking-wider text-[#050505]"
            >
              ADMIN EMAIL OR PHONE
            </label>
            <div className="relative mt-1.5">
              <Mail
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525252]"
              />
              <input
                id="login-identifier"
                type="text"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value)
                  if (authError) setAuthError('')
                }}
                placeholder="admin@brutefit.in"
                className="brute-field w-full border-2 border-[#050505] bg-[#FAFAFA] py-2.5 pl-10 pr-3.5 text-sm font-medium text-[#050505] placeholder:text-[#71717A] transition-colors focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#B6FF00]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block font-condensed text-xs font-bold uppercase tracking-wider text-[#050505]"
            >
              ADMIN PASSCODE
            </label>
            <div className="relative mt-1.5">
              <Lock
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525252]"
              />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (authError) setAuthError('')
                }}
                placeholder="Enter admin passcode"
                className="brute-field w-full border-2 border-[#050505] bg-[#FAFAFA] py-2.5 pl-10 pr-10 text-sm font-medium text-[#050505] placeholder:text-[#71717A] transition-colors focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#B6FF00]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#525252] transition-colors hover:bg-[#B6FF00] hover:text-[#050505]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <FieldError message={authError} />

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <label className="inline-flex cursor-pointer items-center gap-2 font-condensed text-xs font-bold uppercase text-[#292929]">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 accent-[#050505]"
              />
              <span>KEEP SESSION ACTIVE</span>
            </label>

            <Link
              to="/forgot-password"
              className="px-1 font-condensed text-xs font-bold uppercase text-[#050505] underline underline-offset-4 hover:bg-[#B6FF00]"
            >
              RESET PASSCODE?
            </Link>
          </div>

          <button
            type="submit"
            className="brute-angle-both mt-2 flex w-full items-center justify-center gap-2 bg-[#050505] py-3.5 font-display text-xl uppercase tracking-wider text-[#B6FF00] transition-colors hover:bg-[#B6FF00] hover:text-[#050505]"
          >
            <span>{isSubmitting ? 'VERIFYING ACCESS…' : 'UNLOCK ADMIN CONSOLE'}</span>
            <ArrowRight className="h-5 w-5 stroke-[2.5]" />
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between border-t border-[#E4E4E7] pt-3 font-condensed text-[11px] font-bold uppercase tracking-wider text-[#71717A]">
          <span>AUTHORIZED CLUB STAFF ONLY</span>
          <span>THE CAGE HQ</span>
        </div>
      </div>
    </AuthSplitShell>
  )
}
