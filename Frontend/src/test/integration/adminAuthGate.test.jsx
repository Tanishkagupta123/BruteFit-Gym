import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ToastStack from '../../components/common/ToastStack'
import { AppProvider } from '../../context/AppContext'
import AppRoutes from '../../routes/AppRoutes'
import apiClient from '../../services/apiClient'

function renderAppAt(route) {
  return render(
    <AppProvider>
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
        <ToastStack />
      </MemoryRouter>
    </AppProvider>,
  )
}

describe('Admin Private Route Gate & Auth Flow (Integration)', () => {
  beforeEach(() => {
    window.sessionStorage.clear()
    window.localStorage.clear()
    vi.spyOn(apiClient, 'post').mockImplementation((url, credentials) => {
      if (url === '/auth/login/' && credentials.password === 'secure-test-password') {
        return Promise.resolve({ data: {
          access: 'test-access-token',
          refresh: 'test-refresh-token',
          user: { id: 1, username: 'admin', email: 'admin@brutefit.in', name: 'Gym Admin' },
        } })
      }
      return Promise.reject({ response: { data: { detail: 'Invalid admin credentials.' } } })
    })
    vi.spyOn(apiClient, 'get').mockImplementation((url) => {
      if (url === '/admin/dashboard/') {
        return Promise.resolve({
          data: {
            active_members: 0,
            monthly_revenue: 0,
            revenue_chart: [],
            pending_enquiries: 0,
            today_checkins: 0,
            open_enquiries: 0,
            paid_revenue: 0,
          },
        })
      }
      return Promise.resolve({ data: [] })
    })
  })

  it('redirects unauthenticated /gym-admin access to private admin login and blocks wrong credentials', async () => {
    const user = userEvent.setup({ delay: null })
    renderAppAt('/gym-admin')

    expect(screen.getByRole('heading', { name: 'ADMIN CONSOLE LOGIN' })).toBeInTheDocument()

    await user.type(screen.getByLabelText('ADMIN EMAIL OR PHONE'), 'visitor@example.com')
    await user.type(screen.getByLabelText('ADMIN PASSCODE'), 'wrongpass')
    await user.click(screen.getByRole('button', { name: 'UNLOCK ADMIN CONSOLE' }))

    expect(screen.getByRole('alert')).toHaveTextContent(/Invalid admin credentials/i)
    expect(screen.getByRole('heading', { name: 'ADMIN CONSOLE LOGIN' })).toBeInTheDocument()
  })

  it('unlocks Gym Admin Console with valid staff credentials and locks again on Logout', async () => {
    const user = userEvent.setup({ delay: null })
    renderAppAt('/admin')

    expect(screen.getByRole('heading', { name: 'ADMIN CONSOLE LOGIN' })).toBeInTheDocument()

    await user.type(screen.getByLabelText('ADMIN EMAIL OR PHONE'), 'admin@brutefit.in')
    await user.type(screen.getByLabelText('ADMIN PASSCODE'), 'secure-test-password')
    await user.click(screen.getByRole('button', { name: 'UNLOCK ADMIN CONSOLE' }))

    expect(await screen.findByText('Gym Admin Console', {}, { timeout: 5000 })).toBeInTheDocument()

    await user.click(screen.getAllByRole('link', { name: 'Logout' })[0])
    expect(await screen.findByRole('heading', { name: 'ADMIN CONSOLE LOGIN' })).toBeInTheDocument()
    expect(window.sessionStorage.getItem('brutefit_admin_auth')).toBeNull()
  })
})
