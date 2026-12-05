import { ArrowRight, CheckCircle2, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import galleryKettlebellImg from '../../assets/images/gallery-kettlebell.jpg'
import BruteButton from '../../components/common/BruteButton'
import BruteInput from '../../components/forms/BruteInput'
import AuthSplitShell from '../../components/layout/AuthSplitShell'
import { useToast } from '../../hooks/useToast'

export default function EmailVerificationPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { pushToast } = useToast()
  const [otp, setOtp] = useState('')
  const [verified, setVerified] = useState(false)
  const targetEmail = location.state?.email || 'athlete@brutefit.com'

  const handleVerify = (e) => {
    e.preventDefault()
    setVerified(true)
    pushToast('EMAIL VERIFIED — ACCOUNT ACTIVATED')
  }

  return (
    <AuthSplitShell
      heroImage={galleryKettlebellImg}
      heroAlt="Athlete kettlebell swing in chalk dust"
      headlineTop="VERIFY YOUR"
      headlineBottom="EMAIL."
      tagline="ONE FINAL STEP BEFORE ENTERING THE CAGE."
    >
      <div className="border-4 border-[#050505] bg-[#E7E7E4] p-6 shadow-[6px_6px_0_#050505] sm:p-8">
        <h1 className="font-display text-5xl uppercase leading-none text-[#050505]">
          EMAIL VERIFICATION
        </h1>
        <p className="mt-2 font-condensed text-sm font-bold uppercase text-[#292929]">
          VERIFICATION CODE SENT TO: <span className="text-[#050505]">{targetEmail}</span>
        </p>

        {verified ? (
          <div className="mt-6 space-y-5 border-2 border-[#050505] bg-[#FFFFFF] p-5">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-6 w-6 shrink-0 text-[#050505]" />
              <span className="font-condensed text-base font-bold uppercase">
                EMAIL VERIFIED SUCCESSFULLY!
              </span>
            </div>
            <BruteButton
              variant="lime"
              angled
              className="w-full"
              onClick={() => navigate('/customer')}
            >
              <span>GO TO CUSTOMER PORTAL</span>
              <ArrowRight className="h-4 w-4" />
            </BruteButton>
          </div>
        ) : (
          <form onSubmit={handleVerify} className="mt-6 space-y-4">
            <BruteInput
              id="verify-otp"
              label="6-DIGIT OTP CODE"
              hint="Enter any 6 digits for frontend preview (e.g. 123456)"
              errorText="Enter a 6-digit verification code."
              required
              minLength={6}
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="123456"
            />

            <button
              type="submit"
              className="brute-angle-both flex w-full items-center justify-center gap-2 border-2 border-[#050505] bg-[#B6FF00] py-3.5 font-display text-2xl uppercase tracking-wider text-[#050505] shadow-[4px_4px_0_#050505] transition-colors hover:bg-[#050505] hover:text-[#B6FF00]"
            >
              <span>VERIFY EMAIL</span>
              <ArrowRight className="h-5 w-5 stroke-[2.5]" />
            </button>

            <button
              type="button"
              onClick={() => pushToast(`NEW VERIFICATION CODE SENT TO ${targetEmail}`)}
              className="flex w-full items-center justify-center gap-2 border-2 border-[#050505] bg-[#FFFFFF] py-2.5 font-condensed text-xs font-bold uppercase hover:bg-[#D6D6D2]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>RESEND VERIFICATION CODE</span>
            </button>
          </form>
        )}

        <div className="mt-5 text-center font-condensed text-sm font-bold uppercase">
          <Link to="/login" className="underline underline-offset-4 hover:bg-[#B6FF00] px-1">
            BACK TO LOGIN
          </Link>
        </div>
      </div>
    </AuthSplitShell>
  )
}
