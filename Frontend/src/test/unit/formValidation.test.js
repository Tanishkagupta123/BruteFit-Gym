import { describe, expect, it } from 'vitest'
import {
  formatIndianPhone,
  isValidPhoneNumber,
  sanitizePhoneInput,
  sanitizeTenDigitPhone,
  validateEmailField,
  validateLeadFields,
  validateNameField,
  validatePhoneField,
} from '../../utils/formValidation'

describe('formValidation utilities (Unit)', () => {
  describe('sanitizePhoneInput', () => {
    it('strips alphabetic and special characters while preserving digits and formatting symbols', () => {
      expect(sanitizePhoneInput('+91 98114-55290abc!@#')).toBe('+91 98114-55290')
    })

    it('truncates excessively long strings cleanly to 16 chars max', () => {
      expect(sanitizePhoneInput('12345678901234567890')).toHaveLength(16)
    })
  })

  describe('sanitizeTenDigitPhone & formatIndianPhone', () => {
    it('strips non-digits and limits input to 10 digits max', () => {
      expect(sanitizeTenDigitPhone('9811455290123')).toBe('9811455290')
      expect(sanitizeTenDigitPhone('+91 98114-55290')).toBe('9811455290')
      expect(formatIndianPhone('9811455290')).toBe('+91 9811455290')
    })
  })

  describe('isValidPhoneNumber', () => {
    it('accepts exact 10-digit Indian mobile numbers', () => {
      expect(isValidPhoneNumber('9811455290')).toBe(true)
      expect(isValidPhoneNumber('98114 55290')).toBe(true)
    })

    it('accepts exact 12-digit numbers starting with 91', () => {
      expect(isValidPhoneNumber('919811455290')).toBe(true)
      expect(isValidPhoneNumber('+91 98114 55290')).toBe(true)
    })

    it('rejects 9-digit, 11-digit, 12-digit without 91 prefix, and >12-digit numbers', () => {
      expect(isValidPhoneNumber('981145529')).toBe(false)
      expect(isValidPhoneNumber('91981145529')).toBe(false)
      expect(isValidPhoneNumber('449811455290')).toBe(false)
      expect(isValidPhoneNumber('4564564564564564')).toBe(false)
    })
  })

  describe('field validators', () => {
    it('validates names cleanly', () => {
      expect(validateNameField('')).toBe('Please enter your full name')
      expect(validateNameField('A')).toBe('Name must be at least 2 characters')
      expect(validateNameField('Rashi123')).toBe('Use letters and spaces only')
      expect(validateNameField('Rashi Sharma')).toBe('')
    })

    it('validates phone numbers cleanly', () => {
      expect(validatePhoneField('')).toBe('Please enter your phone number')
      expect(validatePhoneField('12345')).toBe('Enter a valid 10-digit mobile number')
      expect(validatePhoneField('+91 98114 55290')).toBe('')
    })

    it('validates optional and required email fields', () => {
      expect(validateEmailField('', { required: true })).toBe('Please enter your email address')
      expect(validateEmailField('', { required: false })).toBe('')
      expect(validateEmailField('rashiasgroup.net.in')).toBe(
        'Enter a valid email (e.g. name@domain.com)',
      )
      expect(validateEmailField('rasjlkasdlkas@.gamil.com.')).toBe(
        'Enter a valid email (e.g. name@domain.com)',
      )
      expect(validateEmailField('rashi@brutefit.in')).toBe('')
    })
  })

  describe('validateLeadFields', () => {
    it('returns field error map for invalid lead payload', () => {
      const errors = validateLeadFields({
        name: '1',
        phone: '999',
        email: 'bad-email',
      })
      expect(errors).toEqual({
        name: 'Name must be at least 2 characters',
        phone: 'Enter a valid 10-digit mobile number',
        email: 'Enter a valid email (e.g. name@domain.com)',
      })
    })

    it('returns empty error object when all lead fields are valid', () => {
      const errors = validateLeadFields({
        name: 'Rashi Verma',
        phone: '919876543210',
        email: 'rashi@example.com',
      })
      expect(errors).toEqual({})
    })
  })
})
