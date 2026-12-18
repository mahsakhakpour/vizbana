import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { surveysToCsv } from '@/lib/csv'

export async function GET() {
  const surveys = db.getSurveys()
  
  if (surveys.length === 0) {
    return NextResponse.json(
      { error: 'No data available' },
      { status: 404 }
    )
  }
  
  const csvContent = surveysToCsv(surveys)

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename=surveys-export.csv'
    }
  })
}