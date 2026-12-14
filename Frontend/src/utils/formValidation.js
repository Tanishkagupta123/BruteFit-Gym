export const NAME_REGEX = /^[A-Za-z][A-Za-z\s.'-]{1,48}$/
export const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/

/**
 * Strip non-phone characters while typing so users can only enter digits and +, space, -, (, ).
 */
export function sanitizePhoneInput(value) {
  return String(value || '').replace(/[^\d+\s()-]/g, '').slice(0, 16)
}

/**
 * Keep only digits (max 10) for +91-prefixed Indian mobile inputs.
 */
export function sanitizeTenDigitPhone(value) {
  let digits = String(value || '').replace(/\D/g, '')
  if (digits.length > 10 && digits.startsWith('91')) {
    digits = digits.slice(2)
  }
  return digits.slice(0, 10)
}

export function formatIndianPhone(value) {
  const digits = sanitizeTenDigitPhone(value)
  return digits ? `+91 ${digits}` : ''
}

export function isValidPhoneNumber(value) {
  const digits = String(value || '').replace(/\D/g, '')
  if (digits.length === 10) return true
  if (digits.length === 12 && digits.startsWith('91')) return true
  return false
}

export function validateNameField(name) {
  const trimmed = String(name || '').trim()
  if (!trimmed) return 'Please enter your full name'
  if (trimmed.length < 2) return 'Name must be at least 2 characters'
  if (!NAME_REGEX.test(trimmed)) return 'Use letters and spaces only'
  return ''
}

export function validatePhoneField(phone) {
  const trimmed = String(phone || '').trim()
  if (!trimmed) return 'Please enter your phone number'
  if (!isValidPhoneNumber(trimmed)) {
    return 'Enter a valid 10-digit mobile number'
  }
  return ''
}

export function validateEmailField(email, { required = true } = {}) {
  const trimmed = String(email || '').trim()
  if (!trimmed) return required ? 'Please enter your email address' : ''
  if (!EMAIL_REGEX.test(trimmed)) return 'Enter a valid email (e.g. name@domain.com)'
  return ''
}

/**
 * Validate standard lead/booking fields and return a map of non-empty error messages.
 */
export function validateLeadFields(
  { name, phone, email },
  { requireEmail = true, requirePhone = true } = {},
) {
  const errors = {}
  const nameErr = validateNameField(name)
  if (nameErr) errors.name = nameErr

  if (requirePhone || String(phone || '').trim()) {
    const phoneErr = validatePhoneField(phone)
    if (phoneErr) errors.phone = phoneErr
  }

  const emailErr = validateEmailField(email, { required: requireEmail })
  if (emailErr) errors.email = emailErr

  return errors
}
