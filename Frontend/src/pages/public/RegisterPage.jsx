import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import galleryRopesImg from '../../assets/images/gallery-ropes.webp'
import BruteInput from '../../components/forms/BruteInput'
import AuthSplitShell from '../../components/layout/AuthSplitShell'
import { useAppContext } from '../../hooks/useAppContext'
import { useToast } from '../../hooks/useToast'
import { sanitizeTenDigitPhone } from '../../utils/formValidation'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { setActiveUser } = useAppContext()
  const { pushToast } = useToast()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.')
      return
    }
    if (!agreed) {
      setErrorMsg('Please agree to the Terms & Conditions.')
      return
    }
    setErrorMsg('')
    setActiveUser((prev) => ({
      ...prev,
      name: fullName.trim() || prev.name,
      email: email.trim() || prev.email,
      role: 'CUSTOMER',
    }))
    pushToast('ACCOUNT CREATED — VERIFY YOUR EMAIL TO CONTINUE')
    navigate('/verify-email', { state: { email: email.trim() } })
  }

  return (
    <AuthSplitShell
      heroImage={galleryRopesImg}
      heroAlt="Athlete training with battle ropes"
      headlineTop="JOIN THE"
      headlineBottom="MOVEMENT."
      tagline="BUILD STRENGTH. TRACK EVERY MILESTONE."
    >
      <div className="border-4 border-[#050505] bg-[#E7E7E4] p-5 shadow-[6px_6px_0_#050505] sm:p-6">
        <h1 className="font-display text-4xl uppercase leading-none text-[#050505] sm:text-5xl">
          CREATE ACCOUNT
        </h1>

        {errorMsg && (
          <div className="mt-3 border-2 border-[#050505] bg-[#050505] px-3.5 py-2 font-condensed text-xs font-bold uppercase text-[#B6FF00]">
            ERROR: {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-2.5">
          <BruteInput
            id="reg-name"
            label="FULL NAME"
            hint="Enter your full legal name"
            errorText="Minimum 2 characters required."
            required
            minLength={2}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full Name"
          />

          <BruteInput
            id="reg-email"
            type="email"
            label="EMAIL ADDRESS"
            hint="Format: you@domain.com"
            errorText="Enter a valid email address."
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />

          <BruteInput
            id="reg-phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            prefix="+91"
            label="PHONE NUMBER"
            hint="10-digit mobile number"
            errorText="Enter a valid 10-digit phone number."
            required
            minLength={10}
            value={phone}
            onChange={(e) => setPhone(sanitizeTenDigitPhone(e.target.value))}
            placeholder="9876543210"
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <BruteInput
              id="reg-password"
              type="password"
              label="PASSWORD"
              hint="Min 6 chars"
              errorText="Min 6 characters."
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
            />
            <BruteInput
              id="reg-confirm"
              type="password"
              label="CONFIRM PASSWORD"
              hint="Re-enter password"
              errorText="Confirm your password."
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm Password"
            />
          </div>

          <label className="flex items-center gap-2.5 pt-1 font-condensed text-xs font-bold uppercase text-[#050505] cursor-pointer">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="h-4 w-4 accent-[#050505]"
            />
            <span>I AGREE TO THE TERMS &amp; CONDITIONS</span>
          </label>

          <button
            type="submit"
            className="brute-angle-both mt-2 flex w-full items-center justify-center gap-2 border-2 border-[#050505] bg-[#B6FF00] py-2.5 font-display text-2xl uppercase tracking-wider text-[#050505] shadow-[4px_4px_0_#050505] transition-colors hover:bg-[#050505] hover:text-[#B6FF00]"
          >
            <span>CREATE ACCOUNT</span>
            <ArrowRight className="h-5 w-5 stroke-[2.5]" />
          </button>
        </form>

        <div className="mt-3 text-center font-condensed text-sm font-bold uppercase text-[#050505]">
          ALREADY HAVE AN ACCOUNT?{' '}
          <Link to="/login" className="underline underline-offset-4 hover:bg-[#B6FF00] px-1">
            LOGIN
          </Link>
        </div>
      </div>
    </AuthSplitShell>
  )
}
