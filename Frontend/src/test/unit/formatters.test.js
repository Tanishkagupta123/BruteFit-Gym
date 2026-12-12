import { describe, expect, it } from 'vitest'
import { formatCurrency, formatDuration, formatShortDate, paginateList } from '../../utils/formatters'

describe('formatters utilities (Unit)', () => {
  describe('formatCurrency', () => {
    it('formats INR currency amounts without fractional decimals', () => {
      expect(formatCurrency(2999)).toBe('₹2,999')
      expect(formatCurrency(28788)).toBe('₹28,788')
      expect(formatCurrency(null)).toBe('₹0')
    })

    it('supports USD formatting when specified', () => {
      expect(formatCurrency(1200, 'USD')).toBe('$1,200')
    })
  })

  describe('formatShortDate', () => {
    it('returns fallback dash on empty value and preserves non-date strings', () => {
      expect(formatShortDate('')).toBe('—')
      expect(formatShortDate('Just now')).toBe('Just now')
    })

    it('formats valid ISO date string in readable en-IN short format', () => {
      const out = formatShortDate('2026-03-15')
      expect(out).toMatch(/15\s+Mar\s+2026/)
    })
  })

  describe('formatDuration', () => {
    it('switches to hour and minute units after an hour', () => {
      expect(formatDuration(4092)).toBe('1h 8m 12s')
      expect(formatDuration(3600)).toBe('1h 0m 0s')
    })

    it('keeps shorter durations readable', () => {
      expect(formatDuration(68)).toBe('1m 8s')
      expect(formatDuration(12)).toBe('12s')
      expect(formatDuration(0)).toBe('Under 1 sec')
    })
  })

  describe('paginateList', () => {
    const items = Array.from({ length: 18 }, (_, i) => i + 1)

    it('slices pages accurately and clamps out-of-range page numbers', () => {
      const page1 = paginateList(items, 1, 8)
      expect(page1.data).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
      expect(page1.totalPages).toBe(3)
      expect(page1.totalItems).toBe(18)

      const pageOver = paginateList(items, 99, 8)
      expect(pageOver.page).toBe(3)
      expect(pageOver.data).toEqual([17, 18])

      const pageUnder = paginateList(items, -2, 8)
      expect(pageUnder.page).toBe(1)
    })

    it('handles empty arrays safely', () => {
      expect(paginateList([], 1, 8)).toEqual({
        data: [],
        page: 1,
        totalPages: 1,
        totalItems: 0,
      })
    })
  })
})
