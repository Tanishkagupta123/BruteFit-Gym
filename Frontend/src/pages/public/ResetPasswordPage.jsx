import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import gallerySquatImg from '../../assets/images/gallery-squat.webp'
import BruteInput from '../../components/forms/BruteInput'
import AuthSplitShell from '../../components/layout/AuthSplitShell'
import { useToast } from '../../hooks/useToast'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const { pushToast } = useToast()
  const [token, setToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const handleReset = (e) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.')
      return
    }
    setErrorMsg('')
    pushToast('PASSWORD UPDATED — LOGIN WITH YOUR NEW CREDENTIALS')
    navigate('/login')
  }

  return (
    <AuthSplitShell
      heroImage={gallerySquatImg}
      heroAlt="Heavy barbell squat inside steel cage"
      headlineTop="FORGE NEW"
      headlineBottom="CREDENTIALS."
      tagline="SECURE YOUR MEMBER OR ADMIN ACCESS."
    >
      <div className="border-4 border-[#050505] bg-[#E7E7E4] p-6 shadow-[6px_6px_0_#050505] sm:p-8">
        <h1 className="font-display text-5xl uppercase leading-none text-[#050505]">
          RESET PASSWORD
        </h1>

        {errorMsg && (
          <div className="mt-4 border-2 border-[#050505] bg-[#050505] px-3.5 py-2 font-condensed text-xs font-bold uppercase text-[#B6FF00]">
            ERROR: {errorMsg}
          </div>
        )}

        <form onSubmit={handleReset} className="mt-5 space-y-4">
          <BruteInput
            id="reset-code"
            label="VERIFICATION CODE"
            hint="Enter the 6-digit code sent to your email"
            errorText="Verification code is required."
            required
            minLength={4}
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="e.g. 482910"
          />
          <BruteInput
            id="reset-new-password"
            type="password"
            label="NEW PASSWORD"
            hint="Minimum 6 characters"
            errorText="Password must be at least 6 characters."
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New Password"
          />
          <BruteInput
            id="reset-confirm-password"
            type="password"
            label="CONFIRM NEW PASSWORD"
            hint="Re-enter your new password"
            errorText="Please confirm your new password."
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm New Password"
          />

          <button
            type="submit"
            className="brute-angle-both flex w-full items-center justify-center gap-2 border-2 border-[#050505] bg-[#B6FF00] py-3.5 font-display text-2xl uppercase tracking-wider text-[#050505] shadow-[4px_4px_0_#050505] transition-colors hover:bg-[#050505] hover:text-[#B6FF00]"
          >
            <span>UPDATE PASSWORD</span>
            <ArrowRight className="h-5 w-5 stroke-[2.5]" />
          </button>
        </form>

        <div className="mt-5 text-center font-condensed text-sm font-bold uppercase">
          <Link to="/login" className="underline underline-offset-4 hover:bg-[#B6FF00] px-1">
            RETURN TO LOGIN
          </Link>
        </div>
      </div>
    </AuthSplitShell>
  )
}
