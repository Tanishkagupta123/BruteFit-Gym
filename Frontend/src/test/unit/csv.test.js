import { afterEach, describe, expect, it, vi } from 'vitest'
import { buildCsvBlob, downloadCsv, toCsv } from '../../utils/csv'

function readBlobBytes(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(new Uint8Array(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsArrayBuffer(blob)
  })
}

describe('csv utilities (Unit)', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('escapes commas, quotes and newlines and blanks out empty values', () => {
    expect(toCsv([['plain', 'has,comma', 'say "hi"', 'line1\nline2', 'carriage\rreturn', null, undefined]])).toBe(
      'plain,"has,comma","say ""hi""","line1\nline2","carriage\rreturn",,',
    )
  })

  it('joins rows with CRLF so Excel opens one record per line', () => {
    expect(toCsv([['section', 'metric', 'value'], ['Summary', 'Active Members', 12]])).toBe(
      'section,metric,value\r\nSummary,Active Members,12',
    )
  })

  it('builds a text/csv blob with a UTF-8 BOM so ₹ renders in Excel', async () => {
    const blob = buildCsvBlob([['Total', '₹12,500']])
    expect(blob.type).toBe('text/csv;charset=utf-8;')
    const bytes = await readBlobBytes(blob)
    expect(Array.from(bytes.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf])
    expect(Buffer.from(bytes).toString('utf8').replace(/^\uFEFF/, '')).toBe('Total,"₹12,500"')
  })

  it('creates a temporary download link with the requested filename and cleans it up', () => {
    const createObjectURL = vi.fn(() => 'blob:mock-url')
    const revokeObjectURL = vi.fn()
    URL.createObjectURL = createObjectURL
    URL.revokeObjectURL = revokeObjectURL
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

    downloadCsv('report-test.csv', [['a', 'b']])

    expect(createObjectURL).toHaveBeenCalledTimes(1)
    expect(createObjectURL.mock.calls[0][0]).toBeInstanceOf(Blob)
    expect(click).toHaveBeenCalledTimes(1)
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-url')
    expect(document.querySelector('a[download="report-test.csv"]')).toBeNull()
  })
})
