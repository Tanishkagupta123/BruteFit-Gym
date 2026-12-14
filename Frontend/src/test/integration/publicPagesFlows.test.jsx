import { render, screen, waitForElementToBeRemoved, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ToastStack from '../../components/common/ToastStack'
import { AppProvider } from '../../context/AppContext'
import apiClient from '../../services/apiClient'
import ContactPage from '../../pages/public/ContactPage'
import MembershipPage from '../../pages/public/MembershipPage'
import ServicesPage from '../../pages/public/ServicesPage'
import TrainersPage from '../../pages/public/TrainersPage'

function renderPage(ui) {
  return render(
    <AppProvider>
      <MemoryRouter>
        {ui}
        <ToastStack />
      </MemoryRouter>
    </AppProvider>,
  )
}

describe('Public Pages Flows (Integration)', () => {
  beforeEach(() => {
    // Forms submit to the real API by design; mock that boundary so the
    // suite is deterministic without a running backend (e.g. in CI).
    // GETs simulate an offline backend so pages keep their bundled catalogue, and the
    // enquiry POST echoes the submitted lead like the Django API does.
    vi.spyOn(apiClient, 'get').mockRejectedValue(new Error('offline'))
    vi.spyOn(apiClient, 'post').mockImplementation((url, payload = {}) =>
      Promise.resolve({
        data: url === '/public/enquiries/'
          ? { id: 4242, status: 'PENDING', created_at: new Date().toISOString(), ...payload }
          : {},
      }),
    )
    vi.spyOn(apiClient, 'patch').mockResolvedValue({ data: {} })
    vi.spyOn(apiClient, 'delete').mockResolvedValue({ data: {} })
  })

  it('filters Services programs and completes session spot booking flow', async () => {
    const user = userEvent.setup({ delay: null })
    renderPage(<ServicesPage />)

    // Both Strength & Recovery service cards appear initially
    expect(screen.getByRole('heading', { name: 'STRENGTH & CONDITIONING' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'RECOVERY & MOBILITY LAB' })).toBeInTheDocument()

    // Filter to RECOVERY only
    await user.click(screen.getByRole('button', { name: 'RECOVERY' }))
    await waitForElementToBeRemoved(() =>
      screen.queryByRole('heading', { name: 'STRENGTH & CONDITIONING' }),
    )
    expect(screen.getByRole('heading', { name: 'RECOVERY & MOBILITY LAB' })).toBeInTheDocument()

    // Open session booking modal from timetable
    const reserveButtons = screen.getAllByRole('button', { name: 'RESERVE SPOT' })
    await user.click(reserveButtons[0])

    const dialog = screen.getByRole('dialog')
    // Submit invalid data first
    await user.type(within(dialog).getByLabelText('Phone Number'), '12345')
    await user.type(within(dialog).getByLabelText('Email Address'), 'invalid-email')
    await user.click(within(dialog).getByRole('button', { name: 'CONFIRM MY SPOT' }))

    expect(within(dialog).getByText('Please enter your full name')).toBeInTheDocument()
    expect(within(dialog).getByText('Enter a valid 10-digit mobile number')).toBeInTheDocument()
    expect(
      within(dialog).getByText('Enter a valid email (e.g. name@domain.com)'),
    ).toBeInTheDocument()

    // Submit valid reservation
    await user.type(within(dialog).getByLabelText('Full Name'), 'Rashi Mehta')
    await user.clear(within(dialog).getByLabelText('Phone Number'))
    await user.type(within(dialog).getByLabelText('Phone Number'), '9811455290')
    await user.clear(within(dialog).getByLabelText('Email Address'))
    await user.type(within(dialog).getByLabelText('Email Address'), 'rashi@brutefit.in')
    await user.click(within(dialog).getByRole('button', { name: 'CONFIRM MY SPOT' }))

    expect(within(dialog).getByText('SESSION SPOT CONFIRMED')).toBeInTheDocument()
    expect(within(dialog).getByText('Spot Booked for Rashi Mehta')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'DONE' }))
    expect(screen.getByRole('button', { name: 'RESERVED' })).toBeInTheDocument()
  })

  it('filters Trainers roster and leaves the expertise marquee hover-controlled', async () => {
    const user = userEvent.setup({ delay: null })
    renderPage(<TrainersPage />)

    expect(screen.getByText('ARJUN VERMA')).toBeInTheDocument()
    expect(screen.getByText('MEERA JOSHI')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'MOBILITY' }))
    expect(screen.getByText('MEERA JOSHI')).toBeInTheDocument()

    expect(screen.getByLabelText('Trainer expertise highlights')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /PAUSE MARQUEE|RESUME MARQUEE/i })).not.toBeInTheDocument()
  })

  it('switches Membership billing between Annual and Monthly and toggles all FAQs', async () => {
    const user = userEvent.setup({ delay: null })
    renderPage(<MembershipPage />)

    // Starts in Annual billing
    expect(screen.getByText('₹28,788')).toBeInTheDocument()
    expect(screen.getByText('₹14,388')).toBeInTheDocument()

    // Toggle switch to Monthly billing
    const billingSwitch = screen.getByRole('switch', {
      name: 'Toggle between monthly and annual billing',
    })
    await user.click(billingSwitch)

    expect(await screen.findByText('₹2,999')).toBeInTheDocument()
    expect(screen.getByText('₹1,499')).toBeInTheDocument()

    // Expand all FAQs then collapse all
    await user.click(screen.getByRole('button', { name: 'EXPAND ALL' }))
    expect(screen.getByRole('button', { name: 'COLLAPSE ALL' })).toBeInTheDocument()
    expect(
      screen.getByText(/instant QR\/NFC pass for round-the-clock warehouse entry/i),
    ).toBeInTheDocument()

    // Select APEX PRO plan and verify rich confirmation card stays inside modal
    await user.click(screen.getByRole('button', { name: /SELECT APEX PRO/i }))
    const modal = screen.getByRole('dialog')
    await user.type(within(modal).getByLabelText('Full Name'), 'Rashi Verma')
    await user.type(within(modal).getByLabelText('Phone Number'), '919811455290')
    await user.type(within(modal).getByLabelText('Email Address'), 'rashi@brutefit.in')
    await user.click(within(modal).getByRole('button', { name: 'RESERVE PASS' }))

    expect(within(modal).getByText('MEMBERSHIP PASS RESERVED')).toBeInTheDocument()
    expect(within(modal).getByText('Welcome to BRUTE|FIT, Rashi Verma')).toBeInTheDocument()
    expect(within(modal).getByRole('button', { name: 'DONE' })).toBeInTheDocument()
  })

  it('validates Contact Us form and renders crisp confirmation card on submit', async () => {
    const user = userEvent.setup({ delay: null })
    renderPage(<ContactPage />)

    // Empty submit triggers validation errors
    await user.click(screen.getByRole('button', { name: 'SEND MESSAGE' }))
    expect(screen.getByText('Full name is required')).toBeInTheDocument()
    expect(screen.getByText('Email is required')).toBeInTheDocument()
    expect(screen.getByText('Phone number is required')).toBeInTheDocument()

    // Fill valid values
    await user.type(screen.getByPlaceholderText('FULL NAME'), 'Kabir Sen')
    await user.type(screen.getByPlaceholderText('EMAIL ADDRESS'), 'kabir@brutefit.in')
    await user.type(screen.getByLabelText('Phone Number'), '9811455290')
    await user.type(screen.getByPlaceholderText('SUBJECT'), 'Trial Pass Enquiry')
    await user.type(
      screen.getByPlaceholderText('MESSAGE'),
      'Looking to join morning strength batch this Monday.',
    )

    await user.click(screen.getByRole('button', { name: 'SEND MESSAGE' }))

    expect(await screen.findByText('ENQUIRY SUBMITTED')).toBeInTheDocument()
    expect(screen.getByText('Thank you, Kabir Sen')).toBeInTheDocument()
    expect(
      screen.getByText('ENQUIRY SUBMITTED — OUR TEAM WILL REACH OUT SHORTLY'),
    ).toBeInTheDocument()
  })
})
