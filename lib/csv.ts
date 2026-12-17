import { format } from 'date-fns'
import { Survey } from '@/types'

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

function numberCell(value: number | undefined): string {
  return typeof value === 'number' && Number.isFinite(value) ? value.toFixed(5) : ''
}

export function surveysToCsv(surveys: Survey[]): string {
  const header = ['Client name', 'Project type', 'Project location', 'Latitude', 'Longitude', 'Submitted at']

  const rows = surveys.map(survey => [
    textCell(survey.name),
    textCell(projectTypeLabels[survey.course] ?? survey.course),
    textCell(survey.address || ''),
    numberCell(survey.lat),
    numberCell(survey.lng),
    textCell(format(new Date(survey.timestamp), 'MMM d, yyyy h:mm a')),
  ])

  // CRLF line endings and a BOM so Excel reads it correctly
  return '\uFEFF' + [header.map(textCell), ...rows].map(row => row.join(',')).join('\r\n') + '\r\n'
}
