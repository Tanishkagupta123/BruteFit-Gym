import { render, screen, waitForElementToBeRemoved } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import BruteInput, { FieldError } from '../../components/forms/BruteInput'
import { SuccessReplyCard } from '../../components/common/StateViews'
import ToastStack from '../../components/common/ToastStack'
import BruteConfirmModal from '../../components/common/BruteConfirmModal'
import { AppProvider } from '../../context/AppContext'
import { useAppContext } from '../../hooks/useAppContext'

function ToastTriggerHelper() {
  const { pushToast } = useAppContext()
  return (
    <button type="button" onClick={() => pushToast('SPOT BOOKED FOR RASHI — SAT 09:00 AM')}>
      Trigger Toast
    </button>
  )
}

describe('Core UI Components (Unit)', () => {
  it('renders FieldError alert only when message is provided', () => {
    const { container, rerender } = render(<FieldError message="" />)
    expect(container).toBeEmptyDOMElement()

    rerender(<FieldError message="Use 10 digits or 91" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Use 10 digits or 91')
  })

  it('wires BruteInput label, aria-invalid, password visibility toggle, and error alert', async () => {
    const user = userEvent.setup()
    render(
      <BruteInput
        id="pass-test"
        type="password"
        label="Password"
        hint="Min 6 chars"
        error="Minimum 6 characters required"
      />,
    )

    const input = screen.getByLabelText('Password')
    expect(input).toHaveAttribute('type', 'password')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('alert')).toHaveTextContent('Minimum 6 characters required')

    const toggle = screen.getByRole('button', { name: 'Show password' })
    await user.click(toggle)
    expect(input).toHaveAttribute('type', 'text')
  })

  it('renders crisp white SuccessReplyCard and invokes onDismiss', async () => {
    const user = userEvent.setup()
    const onDismiss = vi.fn()
    render(
      <SuccessReplyCard
        badge="ENQUIRY SUBMITTED"
        referenceId="ENQ-1041"
        title="Thank you, Rashi"
        message="We've logged your message."
        meta="Ticket logged for rashi@example.com"
        onDismiss={onDismiss}
      />,
    )

    expect(screen.getByRole('status')).toHaveTextContent('Thank you, Rashi')
    expect(screen.getByRole('status')).toHaveTextContent('#ENQ-1041')

    await user.click(screen.getByRole('button', { name: 'Close confirmation' }))
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('displays white high-contrast ToastStack notification and dismisses on click', async () => {
    const user = userEvent.setup()
    render(
      <AppProvider>
        <ToastTriggerHelper />
        <ToastStack />
      </AppProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Trigger Toast' }))
    expect(screen.getByText('SPOT BOOKED FOR RASHI — SAT 09:00 AM')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Dismiss notification' }))
    await waitForElementToBeRemoved(() =>
      screen.queryByText('SPOT BOOKED FOR RASHI — SAT 09:00 AM'),
    )
  })

  it('shows custom delete confirmation popup and wires Cancel/Delete actions', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    const onConfirm = vi.fn()
    render(
      <BruteConfirmModal
        isOpen
        title="Delete this enquiry?"
        message="Delete enquiry from Rashi Mehta? This cannot be undone."
        onClose={onClose}
        onConfirm={onConfirm}
      />,
    )

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Delete enquiry from Rashi Mehta? This cannot be undone.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onClose).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'DELETE' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })
})
