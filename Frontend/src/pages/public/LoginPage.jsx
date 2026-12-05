import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import heroDeadliftImg from '../../assets/images/gritty-deadlift.png'
import BruteInput from '../../components/forms/BruteInput'
import AuthSplitShell from '../../components/layout/AuthSplitShell'
import { useAppContext } from '../../hooks/useAppContext'
import { useToast } from '../../hooks/useToast'

export default function LoginPage() {
  const navigate = useNavigate()
  const { setActiveUser } = useAppContext()
  const { pushToast } = useToast()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)

  const handleLogin = (e) => {
    e.preventDefault()
    setActiveUser((prev) => ({
      ...prev,
      email: identifier.trim() || prev.email,
      role: 'CUSTOMER',
    }))
    pushToast('LOGIN SUCCESSFUL — WELCOME BACK TO THE CAGE')
    navigate('/customer')
  }

  return (
    <AuthSplitShell
      heroImage={heroDeadliftImg}
      heroAlt="Athlete deadlifting in dark gym"
      headlineTop="ENTER THE"
      headlineBottom="IRON CAGE."
      tagline="UNAPOLOGETIC TRAINING FOR THE ELITE."
    >
      <div className="border-4 border-[#B6FF00] bg-[#E7E7E4] p-1 shadow-[6px_6px_0_#050505]">
        <div className="border-4 border-[#050505] bg-[#E7E7E4] p-6 sm:p-8">
          <h1 className="font-display text-5xl uppercase leading-none text-[#050505]">
            MEMBER LOGIN
          </h1>
          <p className="mt-1 font-condensed text-sm font-bold uppercase tracking-wider text-[#292929]">
            NO EXCUSES. GET BACK TO THE GRIND.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <BruteInput
              id="login-identifier"
              label="EMAIL OR PHONE"
              hint="Enter your registered email or mobile number"
              errorText="Please enter your email or phone number."
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="EMAIL OR PHONE NUMBER"
            />

            <BruteInput
              id="login-password"
              type="password"
              label="PASSWORD"
              hint="Minimum 6 characters"
              errorText="Password must be at least 6 characters."
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
            />

            <div className="flex items-center justify-between gap-2 pt-1">
              <label className="inline-flex items-center gap-2 font-condensed text-xs font-bold uppercase text-[#050505] cursor-pointer">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 accent-[#050505]"
                />
                <span>REMEMBER ME</span>
              </label>

              <Link
                to="/forgot-password"
                className="font-condensed text-xs font-bold uppercase underline underline-offset-4 hover:bg-[#B6FF00] px-1"
              >
                FORGOT PASSWORD?
              </Link>
            </div>

            <button
              type="submit"
              className="brute-angle-both mt-2 flex w-full items-center justify-center gap-2 border-2 border-[#050505] bg-[#B6FF00] py-3.5 font-display text-2xl uppercase tracking-wider text-[#050505] shadow-[4px_4px_0_#050505] transition-colors hover:bg-[#050505] hover:text-[#B6FF00]"
            >
              <span>LOGIN</span>
              <ArrowRight className="h-5 w-5 stroke-[2.5]" />
            </button>
          </form>

          <div className="mt-5 text-center font-condensed text-sm font-bold uppercase text-[#050505]">
            DON&apos;T HAVE AN ACCOUNT?{' '}
            <Link to="/register" className="bg-[#B6FF00] px-1.5 py-0.5 underline underline-offset-2">
              SIGN UP
            </Link>
          </div>

          {/* Quick Role Access Shortcuts for SaaS Portals */}
          <div className="mt-6 border-t-2 border-[#050505]/30 pt-4">
            <div className="mb-2 text-center font-condensed text-[10px] font-bold uppercase tracking-widest text-[#292929]">
              QUICK PORTAL ACCESS (FRONTEND DEMO)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/customer"
                className="border-2 border-[#050505] bg-[#FFFFFF] py-1.5 text-center font-condensed text-[11px] font-bold uppercase hover:bg-[#B6FF00]"
              >
                MEMBER PORTAL
              </Link>
              <Link
                to="/gym-admin"
                className="border-2 border-[#050505] bg-[#050505] py-1.5 text-center font-condensed text-[11px] font-bold uppercase text-[#B6FF00] hover:bg-[#292929]"
              >
                GYM ADMIN
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AuthSplitShell>
  )
}
