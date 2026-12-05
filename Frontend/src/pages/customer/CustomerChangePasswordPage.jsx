import { Check, Eye, EyeOff, KeyRound, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import BruteButton from '../../components/common/BruteButton'
import { useAppContext } from '../../hooks/useAppContext'

export default function CustomerChangePasswordPage() {
  const { pushToast } = useAppContext()
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [newPw, setNewPw] = useState('')
  const [confirmPw, setConfirmPw] = useState('')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  })

  const checks = [
    { label: 'At least 8 characters', ok: newPw.length >= 8 },
    { label: 'Contains uppercase letter', ok: /[A-Z]/.test(newPw) },
    { label: 'Contains number or symbol', ok: /[0-9!@#$%^&*]/.test(newPw) },
  ]

  const onSubmit = () => {
    pushToast('PASSWORD UPDATED — ALL OTHER SESSIONS SIGNED OUT')
    reset()
    setNewPw('')
    setConfirmPw('')
  }

  return (
    <div className="space-y-6">
      <div className="border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]">
        <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
          ACCOUNT CREDENTIALS &amp; SECURITY
        </div>
        <h1 className="mt-1 font-display text-4xl uppercase leading-none text-[#050505]">
          CHANGE PASSWORD
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5 border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505] lg:col-span-7"
        >
          <div>
            <label
              htmlFor="pw-current"
              className="block font-condensed text-xs font-bold uppercase tracking-wider text-[#050505]"
            >
              CURRENT PASSWORD
            </label>
            <div className="relative mt-1.5">
              <input
                id="pw-current"
                type={showCurrent ? 'text' : 'password'}
                placeholder="Enter current password"
                {...register('currentPassword', { required: 'Current password is required' })}
                className="w-full border-[3px] border-[#050505] bg-[#FFFFFF] px-3.5 py-2.5 pr-11 text-sm font-medium text-[#050505] focus:outline-none focus:shadow-[3px_3px_0_#B6FF00]"
              />
              <button
                type="button"
                aria-label="Toggle current password"
                onClick={() => setShowCurrent((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#050505]"
              >
                {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.currentPassword && (
              <p className="mt-1 font-condensed text-xs font-bold uppercase text-[#050505]">
                ERROR: {errors.currentPassword.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="pw-new"
              className="block font-condensed text-xs font-bold uppercase tracking-wider text-[#050505]"
            >
              NEW PASSWORD
            </label>
            <div className="relative mt-1.5">
              <input
                id="pw-new"
                type={showNew ? 'text' : 'password'}
                placeholder="Minimum 8 characters"
                {...register('newPassword', {
                  required: 'New password is required',
                  minLength: { value: 8, message: 'Password must be at least 8 characters' },
                  onChange: (e) => setNewPw(e.target.value),
                })}
                className="w-full border-[3px] border-[#050505] bg-[#FFFFFF] px-3.5 py-2.5 pr-11 text-sm font-medium text-[#050505] focus:outline-none focus:shadow-[3px_3px_0_#B6FF00]"
              />
              <button
                type="button"
                aria-label="Toggle new password"
                onClick={() => setShowNew((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#050505]"
              >
                {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.newPassword && (
              <p className="mt-1 font-condensed text-xs font-bold uppercase text-[#050505]">
                ERROR: {errors.newPassword.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="pw-confirm"
              className="block font-condensed text-xs font-bold uppercase tracking-wider text-[#050505]"
            >
              CONFIRM NEW PASSWORD
            </label>
            <input
              id="pw-confirm"
              type={showNew ? 'text' : 'password'}
              placeholder="Re-enter new password"
              {...register('confirmPassword', {
                required: 'Please confirm your new password',
                validate: (val) => val === newPw || 'Passwords do not match',
                onChange: (e) => setConfirmPw(e.target.value),
              })}
              className="mt-1.5 w-full border-[3px] border-[#050505] bg-[#FFFFFF] px-3.5 py-2.5 text-sm font-medium text-[#050505] focus:outline-none focus:shadow-[3px_3px_0_#B6FF00]"
            />
            {errors.confirmPassword && (
              <p className="mt-1 font-condensed text-xs font-bold uppercase text-[#050505]">
                ERROR: {errors.confirmPassword.message}
              </p>
            )}
            {confirmPw && confirmPw === newPw && !errors.confirmPassword && (
              <p className="mt-1 font-condensed text-xs font-bold uppercase text-[#050505]">
                MATCHED — READY TO UPDATE
              </p>
            )}
          </div>

          <div className="pt-2">
            <BruteButton type="submit" variant="lime" size="lg" angled>
              <KeyRound className="h-4 w-4 stroke-[2.5]" />
              <span>UPDATE PASSWORD</span>
            </BruteButton>
          </div>
        </form>

        {/* Password Strength & Security Rules */}
        <div className="flex flex-col justify-between border-4 border-[#050505] bg-[#050505] p-6 text-[#FFFFFF] shadow-[6px_6px_0_#B6FF00] lg:col-span-5">
          <div>
            <div className="flex items-center gap-2 border-b-2 border-[#292929] pb-3 text-[#B6FF00]">
              <ShieldAlert className="h-5 w-5" />
              <h2 className="font-display text-2xl uppercase">PASSWORD REQUIREMENTS</h2>
            </div>

            <ul className="mt-5 space-y-3">
              {checks.map((c) => (
                <li
                  key={c.label}
                  className="flex items-center gap-3 font-condensed text-sm font-bold uppercase"
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center border-2 ${
                      c.ok
                        ? 'border-[#B6FF00] bg-[#B6FF00] text-[#050505]'
                        : 'border-[#292929] bg-[#141414] text-[#D6D6D2]'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                  <span className={c.ok ? 'text-[#B6FF00]' : 'text-[#D6D6D2]'}>{c.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 border-t-2 border-[#292929] pt-4 text-xs text-[#D6D6D2]">
            <div className="font-condensed font-bold uppercase text-[#FFFFFF]">
              LAST PASSWORD ROTATION
            </div>
            <p className="mt-1">01 Nov 2026 • Verified session from New Delhi, IN</p>
          </div>
        </div>
      </div>
    </div>
  )
}
