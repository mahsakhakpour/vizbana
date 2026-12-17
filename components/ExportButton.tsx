'use client'

import { db } from '@/lib/db'
import { surveysToCsv } from '@/lib/csv'

export default function ExportButton() {
  const handleExport = () => {
    const surveys = db.getSurveys()
    if (surveys.length === 0) {
      alert('No data to export')
      return
    }

    const blob = new Blob([surveysToCsv(surveys)], { type: 'text/csv;charset=utf-8' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'vizbana-responses.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  return (
    <button
      onClick={handleExport}
      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
    >
      Export to CSV
    </button>
  )
}
