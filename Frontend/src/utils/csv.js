function escapeCsvCell(value) {
  const text = value === null || value === undefined ? '' : String(value)
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

export function toCsv(rows) {
  return rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n')
}

export function buildCsvBlob(rows) {
  // Prefix with a UTF-8 BOM so Excel renders ₹ and other non-ASCII characters correctly.
  return new Blob([`\uFEFF${toCsv(rows)}`], { type: 'text/csv;charset=utf-8;' })
}

export function downloadCsv(filename, rows) {
  const blob = buildCsvBlob(rows)
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
