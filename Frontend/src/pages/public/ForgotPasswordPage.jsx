import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import aboutWarehouseImg from '../../assets/images/about-warehouse.webp'
import BruteButton from '../../components/common/BruteButton'
import BruteInput from '../../components/forms/BruteInput'
import AuthSplitShell from '../../components/layout/AuthSplitShell'
import { useToast } from '../../hooks/useToast'
import apiClient from '../../services/apiClient'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const { pushToast } = useToast()

  const handleSubmit = async (e) => {
    e.preventDefault()
    const trimmedEmail = email.trim()
    if (!trimmedEmail) return
    setSubmitting(true)
    try {
      await apiClient.post('/public/password-reset/', { email: trimmedEmail })
      setSent(true)
      pushToast('IF THAT EMAIL EXISTS, A RESET LINK IS ON ITS WAY')
    } catch (error) {
      const detail = error.response?.data
      const firstDetail = detail && typeof detail === 'object' ? Object.values(detail)[0] : undefined
      const message = (typeof detail === 'string' && detail)
        || (typeof firstDetail === 'string' && firstDetail)
        || (Array.isArray(firstDetail) && firstDetail[0])
        || 'RESET REQUEST FAILED — PLEASE RETRY'
      pushToast(message, 'dark')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthSplitShell
      heroImage={aboutWarehouseImg}
      heroAlt="BRUTE FIT industrial gym floor"
      headlineTop="RESET YOUR"
      headlineBottom="ACCESS."
      tagline="LOCKED OUT? RECOVER YOUR ACCOUNT FAST."
    >
      <div className="border-4 border-[#050505] bg-[#E7E7E4] p-6 shadow-[6px_6px_0_#050505] sm:p-8">
        <h1 className="font-display text-5xl uppercase leading-none text-[#050505]">
          FORGOT PASSWORD
        </h1>
        <p className="mt-2 font-condensed text-sm font-bold uppercase text-[#292929]">
          ENTER YOUR REGISTERED EMAIL TO RECEIVE A RESET CODE.
        </p>

        {sent ? (
          <div className="mt-6 space-y-5 border-2 border-[#050505] bg-[#FFFFFF] p-5">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#050505]" />
              <div className="text-sm font-medium text-[#050505]">
                If an account exists for <strong>{email}</strong>, we've emailed a secure reset link. Open that link to choose a new password.
              </div>
            </div>
            <BruteButton to="/reset-password" variant="lime" angled className="w-full">
              <span>HAVE A RESET LINK?</span>
              <ArrowRight className="h-4 w-4" />
            </BruteButton>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <BruteInput
              id="forgot-email"
              type="email"
              label="REGISTERED EMAIL"
              hint="Format: you@domain.com"
              errorText="Enter a valid email address."
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            <button
              type="submit"
              disabled={submitting}
              className="brute-angle-both flex w-full items-center justify-center gap-2 bg-[#B6FF00] py-3.5 font-display text-2xl uppercase tracking-wider text-[#050505] transition-colors hover:bg-[#050505] hover:text-[#B6FF00] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{submitting ? 'SENDING…' : 'SEND RESET LINK'}</span>
              <ArrowRight className="h-5 w-5 stroke-[2.5]" />
            </button>
          </form>
        )}

        <div className="mt-6 text-center font-condensed text-sm font-bold uppercase">
          REMEMBERED IT?{' '}
          <Link to="/login" className="underline underline-offset-4 hover:bg-[#B6FF00] px-1">
            BACK TO LOGIN
          </Link>
        </div>
      </div>
    </AuthSplitShell>
  )
}
