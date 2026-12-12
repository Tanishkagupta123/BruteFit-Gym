import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import apiClient from '../../services/apiClient'

const ACCESS_KEY = 'brutefit_platform_access_token'

export default function PortalLoginPage() {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  if (localStorage.getItem(ACCESS_KEY)) return <Navigate to="/super-admin" replace />
  const submit = async (event) => {
    event.preventDefault()
    try {
      const { data } = await apiClient.post('/auth/login/', { identifier, password })
      if (data.user.role !== 'SUPER_ADMIN') throw new Error('Super Admin access is required.')
      localStorage.setItem(ACCESS_KEY, data.access)
      localStorage.setItem('brutefit_platform_refresh_token', data.refresh)
      localStorage.setItem('brutefit_platform_role', data.user.role)
      navigate(location.state?.from || '/super-admin', { replace: true })
    } catch (e) { setError(e.response?.data?.detail || e.message || 'Could not sign in. Check your details.') }
  }
  return <main className="grid min-h-screen place-items-center bg-[#E7E7E4] p-4"><form onSubmit={submit} className="w-full max-w-md space-y-4 border-4 border-black bg-white p-7 shadow-[7px_7px_0_#B6FF00]"><p className="font-condensed text-xs font-bold uppercase tracking-widest">BRUTE|FIT PLATFORM ADMIN PORTAL</p><h1 className="font-display text-4xl uppercase">Super Admin Sign In</h1><label className="block text-sm font-bold">Email or phone<input required value={identifier} onChange={(e) => setIdentifier(e.target.value)} className="mt-1 w-full border-2 border-black p-3" /></label><label className="block text-sm font-bold">Password<input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full border-2 border-black p-3" /></label>{error && <p role="alert" className="text-sm font-bold text-red-700">{error}</p>}<button className="w-full bg-[#B6FF00] p-3 font-bold uppercase">Sign in</button></form></main>
}
