import { Survey } from '@/types'

// The server runs on UTC, so show times in Vancouver time, e.g. "Dec 14, 2026 11:00 AM"
const dateParts = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Vancouver',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

function readableDate(timestamp: string): string {
  const p = Object.fromEntries(dateParts.formatToParts(new Date(timestamp)).map(x => [x.type, x.value]))
  return `${p.month} ${p.day}, ${p.year} ${p.hour}:${p.minute} ${p.dayPeriod}`
}

const projectTypeLabels: Record<Survey['course'], string> = {
  residential: 'Residential',
  commercial: 'Commercial',
  industrial: 'Industrial',
}

// Quote a text field when needed so commas, quotes and line breaks stay in one
// cell. Text starting with = + - @ is prefixed so spreadsheets don't run it as a formula.
function textCell(value: string): string {
  let text = value ?? ''
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  if (/[",\r\n]/.test(text)) text = `"${text.replace(/"/g, '""')}"`
  return text
}

export function surveysToCsv(surveys: Survey[]): string {
  const header = ['Client name', 'Project type', 'Project location', 'Submitted at']

  const rows = surveys.map(survey => [
    textCell(survey.name),
    textCell(projectTypeLabels[survey.course] ?? survey.course),
    textCell(survey.address || ''),
    textCell(readableDate(survey.timestamp)),
  ])

  // CRLF line endings and a BOM so Excel reads it correctly
  return '\uFEFF' + [header.map(textCell), ...rows].map(row => row.join(',')).join('\r\n') + '\r\n'
}
