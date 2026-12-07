import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import ToastStack from '../../components/common/ToastStack'
import { AppProvider } from '../../context/AppContext'
import AppRoutes from '../../routes/AppRoutes'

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
    await user.type(screen.getByLabelText('ADMIN PASSCODE'), 'Brute@2026')
    await user.click(screen.getByRole('button', { name: 'UNLOCK ADMIN CONSOLE' }))

    expect(await screen.findByText('Gym Admin Console')).toBeInTheDocument()

    await user.click(screen.getAllByRole('link', { name: 'Logout' })[0])
    expect(await screen.findByRole('heading', { name: 'ADMIN CONSOLE LOGIN' })).toBeInTheDocument()
    expect(window.sessionStorage.getItem('brutefit_admin_auth')).toBeNull()
  })
})
