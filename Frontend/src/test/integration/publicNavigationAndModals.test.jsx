import { render, screen, waitFor, waitForElementToBeRemoved, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, Link } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ToastStack from '../../components/common/ToastStack'
import { AppProvider } from '../../context/AppContext'
import apiClient from '../../services/apiClient'
import PublicLayout from '../../layouts/PublicLayout'
import { GymAdminEnquiriesPage } from '../../pages/gym-admin/GymAdminFinancePages'
import AboutPage from '../../pages/public/AboutPage'
import ContactPage from '../../pages/public/ContactPage'
import GalleryPage from '../../pages/public/GalleryPage'
import MembershipPage from '../../pages/public/MembershipPage'
import ServicesPage from '../../pages/public/ServicesPage'
import TrainersPage from '../../pages/public/TrainersPage'

function renderWithAppRouter(initialRoute = '/about') {
  return render(
    <AppProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/about" element={<AboutPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/trainers" element={<TrainersPage />} />
            <Route path="/membership" element={<MembershipPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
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

afterEach(() => {
  localStorage.removeItem('brutefit_analytics_visitor_v1')
  sessionStorage.removeItem('brutefit_analytics_session_v1')
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

beforeEach(() => {
  // Mock the API boundary (same pattern as adminAuthGate.test.jsx) so these
  // flows do not depend on a locally running Django/MySQL backend.
  vi.spyOn(apiClient, 'get').mockResolvedValue({ data: [] })
  let lastEnquiry = {}
  vi.spyOn(apiClient, 'post').mockImplementation((url, payload = {}) => {
    if (url === '/public/enquiries/') {
      lastEnquiry = { id: 4242, status: 'PENDING', created_at: new Date().toISOString(), ...payload }
      return Promise.resolve({ data: lastEnquiry })
    }
    if (url.startsWith('/admin/enquiries/') && url.endsWith('/convert/')) {
      return Promise.resolve({
        data: {
          member: {
            id: 77,
            name: lastEnquiry.name || 'Lead',
            member_code: 'BF-IND-4242',
            plan_name: '',
            coach_name: '',
            expiry_date: payload.expiry_date || '',
            status: payload.status || 'TRIAL',
          },
          enquiry: { ...lastEnquiry, status: 'APPROVED' },
        },
      })
    }
    return Promise.resolve({ data: {} })
  })
  vi.spyOn(apiClient, 'patch').mockResolvedValue({ data: {} })
  vi.spyOn(apiClient, 'delete').mockResolvedValue({ data: {} })
})

describe('Public Navbar, Modals & Admin Enquiry Sync (Integration)', () => {
  it('automatically sends anonymous page analytics on page load without a consent banner', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: '98b47a2c-fb52-44fd-849e-584120dabb10' }),
    })
    vi.stubGlobal('fetch', fetchMock)
    renderWithAppRouter('/membership')

    expect(screen.queryByRole('complementary', { name: 'Anonymous analytics choice' })).not.toBeInTheDocument()
    await waitFor(() => expect(fetchMock).toHaveBeenCalled())

    expect(fetchMock.mock.calls[0][0]).toContain('/public/analytics/page-views/')
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).page_path).toBe('/membership')
  })

  it('renders every public page when navigating directly from the navbar', async () => {
    const user = userEvent.setup({ delay: null })
    renderWithAppRouter('/about')

    const routes = [
      { label: 'SERVICES', marker: '02 / TRAINING PROGRAMS & SYSTEMS' },
      { label: 'TRAINERS', marker: '03 / PERFORMANCE ROSTER' },
      { label: 'MEMBERSHIP', marker: '04 / ACCESS TIERS & PRICING' },
      { label: 'GALLERY', marker: '05 / INSIDE THE IRON CAGE' },
      { label: 'CONTACT', marker: '06 / CONTACT HEADQUARTERS' },
    ]

    for (const route of routes) {
      await user.click(screen.getAllByRole('link', { name: route.label, exact: true })[0])
      expect(await screen.findByText(route.marker)).toBeInTheDocument()
    }
  })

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
    expect(within(dialog).getByText('Enter a valid 10-digit mobile number')).toBeInTheDocument()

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

    // Current admin flow converts the lead into a real member (which also
    // marks the enquiry APPROVED server-side).
    await user.click(within(rashiRow).getByRole('button', { name: 'CONVERT' }))
    await user.click(screen.getByRole('button', { name: 'CONVERT TO MEMBER' }))
    expect(await screen.findByText('MEMBER CREATED SUCCESSFULLY')).toBeInTheDocument()
    expect(screen.getByText('BF-IND-4242')).toBeInTheDocument()

    const convertDialog = screen.getByRole('dialog')
    await user.click(within(convertDialog).getByRole('button', { name: 'DONE' }))

    const updatedRow = screen.getByText('Rashi Verma').closest('tr')
    expect(within(updatedRow).getByText('APPROVED')).toBeInTheDocument()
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
