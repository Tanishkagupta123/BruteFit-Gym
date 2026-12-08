import { render, screen, waitForElementToBeRemoved, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, Link } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import ToastStack from '../../components/common/ToastStack'
import { AppProvider } from '../../context/AppContext'
import PublicLayout from '../../layouts/PublicLayout'
import { GymAdminEnquiriesPage } from '../../pages/gym-admin/GymAdminFinancePages'
import AboutPage from '../../pages/public/AboutPage'
import ContactPage from '../../pages/public/ContactPage'

function renderWithAppRouter(initialRoute = '/about') {
  return render(
    <AppProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Route>
          <Route path="/gym-admin/enquiries" element={<GymAdminEnquiriesPage />} />
        </Routes>
        <nav aria-label="Test route switcher">
          <Link to="/gym-admin/enquiries">Go To Admin Enquiries</Link>
        </nav>
        <ToastStack />
      </MemoryRouter>
    </AppProvider>,
  )
}

describe('Public Navbar, Modals & Admin Enquiry Sync (Integration)', () => {
  it('toggles mobile navigation drawer open and closed via hamburger button', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithAppRouter('/about')

    const toggleBtn = screen.getByRole('button', { name: 'Open navigation menu' })
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false')

    await user.click(toggleBtn)
    const closeBtn = screen.getByRole('button', { name: 'Close navigation menu' })
    expect(closeBtn).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('navigation', { name: 'Mobile navigation' })).toBeInTheDocument()

    await user.click(closeBtn)
    await waitForElementToBeRemoved(() =>
      screen.queryByRole('navigation', { name: 'Mobile navigation' }),
    )
  })

  it('validates Join Now popup fields and syncs a valid enquiry into Gym Admin Enquiries', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithAppRouter('/about')

    // Click first JOIN NOW button in navbar
    await user.click(screen.getAllByRole('button', { name: 'JOIN NOW' })[0])

    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText('JOIN BRUTE|FIT')).toBeInTheDocument()

    // Invalid submission should show inline validation errors and keep form open
    await user.type(within(dialog).getByLabelText('FULL NAME *'), '123')
    await user.type(within(dialog).getByLabelText('MOBILE NUMBER *'), '9999')
    await user.click(within(dialog).getByRole('button', { name: 'SUBMIT JOIN REQUEST' }))

    expect(within(dialog).getByText('Use letters and spaces only')).toBeInTheDocument()
    expect(within(dialog).getByText('Use 10 digits or 12 digits with 91')).toBeInTheDocument()

    // Fix inputs with valid name + 12-digit 91 phone number
    await user.clear(within(dialog).getByLabelText('FULL NAME *'))
    await user.type(within(dialog).getByLabelText('FULL NAME *'), 'Rashi Verma')
    await user.clear(within(dialog).getByLabelText('MOBILE NUMBER *'))
    await user.type(within(dialog).getByLabelText('MOBILE NUMBER *'), '919811455290')
    await user.click(within(dialog).getByRole('button', { name: 'SUBMIT JOIN REQUEST' }))

    // Verify white confirmation card + toast notification appear
    expect(within(dialog).getByText('JOIN REQUEST CONFIRMED')).toBeInTheDocument()
    expect(within(dialog).getByText('Welcome to BRUTE|FIT, Rashi Verma')).toBeInTheDocument()
    expect(
      screen.getByText('REQUEST SUBMITTED — OUR CLUB TEAM WILL CALL YOU SHORTLY'),
    ).toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: 'DONE' }))

    // Navigate to Gym Admin Enquiries and verify live sync + approval workflow
    await user.click(screen.getByRole('link', { name: 'Go To Admin Enquiries' }))
    expect(screen.getByText('Rashi Verma')).toBeInTheDocument()

    const rashiRow = screen.getByText('Rashi Verma').closest('tr')
    expect(within(rashiRow).getByText('PENDING')).toBeInTheDocument()

    await user.click(within(rashiRow).getByRole('button', { name: 'APPROVE' }))
    expect(within(rashiRow).getByText('APPROVED')).toBeInTheDocument()
  })

  it('shows inline COPIED confirmation inside CallNowModal when copying helpline number', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithAppRouter('/about')

    await user.click(screen.getAllByRole('button', { name: 'CALL NOW' })[0])

    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText('CALL BRUTE|FIT DESK')).toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: 'COPY NUMBER' }))
    expect(within(dialog).getByRole('button', { name: 'COPIED ✓' })).toBeInTheDocument()
    expect(within(dialog).getByText('NUMBER COPIED')).toBeInTheDocument()
  })
})
