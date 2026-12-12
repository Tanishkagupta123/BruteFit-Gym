import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import gallerySquatImg from '../../assets/images/gallery-squat.webp'
import BruteInput from '../../components/forms/BruteInput'
import AuthSplitShell from '../../components/layout/AuthSplitShell'
import { useToast } from '../../hooks/useToast'
import apiClient from '../../services/apiClient'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const { pushToast } = useToast()
  const [uid, setUid] = useState(searchParams.get('uid') || '')
  const [token, setToken] = useState(searchParams.get('token') || '')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  const hasLink = Boolean(uid && token)

  const handleReset = async (e) => {
    e.preventDefault()
    if (!uid.trim() || !token.trim()) {
      setErrorMsg('Open the reset link from your email, or paste its UID and token below.')
      return
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.')
      return
    }
    if (newPassword.length < 10) {
      setErrorMsg('Password must be at least 10 characters.')
      return
    }
    setErrorMsg('')
    setSubmitting(true)
    try {
      await apiClient.post('/public/password-reset/confirm/', {
        uid: uid.trim(),
        token: token.trim(),
        new_password: newPassword,
      })
      setDone(true)
      pushToast('PASSWORD UPDATED — LOGIN WITH YOUR NEW CREDENTIALS')
    } catch (error) {
      const detail = error.response?.data
      const firstDetail = detail && typeof detail === 'object' ? Object.values(detail)[0] : undefined
      const message = (typeof detail === 'string' && detail)
        || (typeof firstDetail === 'string' && firstDetail)
        || (Array.isArray(firstDetail) && firstDetail[0])
        || 'RESET LINK IS INVALID OR EXPIRED — REQUEST A NEW ONE'
      setErrorMsg(message)
    } finally {
      setSubmitting(false)
    }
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

        {done ? (
          <div className="mt-5 space-y-5 border-2 border-[#050505] bg-[#FFFFFF] p-5">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#050505]" />
              <div className="text-sm font-medium text-[#050505]">
                Your password has been updated. Sign in with your new credentials to continue.
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                to="/cage-admin"
                className="flex flex-1 items-center justify-center gap-2 border-2 border-[#050505] bg-[#FFFFFF] py-3 font-condensed text-sm font-bold uppercase tracking-wider text-[#050505] hover:bg-[#B6FF00]"
              >
                ADMIN SIGN IN
                <ArrowRight className="h-4 w-4 stroke-[2.5]" />
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleReset} className="mt-5 space-y-4">
            {hasLink ? (
              <p className="border-2 border-[#050505] bg-[#FFFFFF] px-3 py-2 font-condensed text-xs font-bold uppercase text-[#050505]">
                RESET LINK DETECTED — CHOOSE YOUR NEW PASSWORD BELOW.
              </p>
            ) : (
              <p className="border-2 border-[#B45309] bg-[#FFFBEB] px-3 py-2 font-condensed text-xs font-bold uppercase text-[#7C2D12]">
                NO RESET LINK DETECTED. OPEN THE LINK FROM YOUR EMAIL, OR PASTE THE UID AND TOKEN.
              </p>
            )}

            {!hasLink && (
              <div className="space-y-3">
                <BruteInput
                  id="reset-uid"
                  label="RESET UID"
                  value={uid}
                  onChange={(e) => setUid(e.target.value)}
                  placeholder="From the reset link (uid=...)"
                />
                <BruteInput
                  id="reset-token"
                  label="RESET TOKEN"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="From the reset link (token=...)"
                />
              </div>
            )}

            <BruteInput
              id="reset-new-password"
              type="password"
              label="NEW PASSWORD"
              hint="Minimum 10 characters"
              errorText="Password must be at least 10 characters."
              required
              minLength={10}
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
              minLength={10}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm New Password"
            />

            <button
              type="submit"
              disabled={submitting}
              className="brute-angle-both flex w-full items-center justify-center gap-2 border-2 border-[#050505] bg-[#B6FF00] py-3.5 font-display text-2xl uppercase tracking-wider text-[#050505] shadow-[4px_4px_0_#050505] transition-colors hover:bg-[#050505] hover:text-[#B6FF00] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{submitting ? 'UPDATING…' : 'UPDATE PASSWORD'}</span>
              <ArrowRight className="h-5 w-5 stroke-[2.5]" />
            </button>
          </form>
        )}

        <div className="mt-5 text-center font-condensed text-sm font-bold uppercase">
          <Link to="/login" className="underline underline-offset-4 hover:bg-[#B6FF00] px-1">
            RETURN TO LOGIN
          </Link>
        </div>
      </div>
    </AuthSplitShell>
  )
}
