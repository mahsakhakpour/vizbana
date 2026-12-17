// Browser-only store for the demo: each visitor's responses live in their own
// localStorage. When storage is empty, it is filled with made-up sample data.
import { Survey, SurveyStats } from '@/types'
import { demoSurveys } from '@/lib/demoData'

const STORAGE_KEY = 'vizbana-surveys'

function save(surveys: Survey[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(surveys))
}

function load(): Survey[] {
  if (typeof window === 'undefined') return []

  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {
    // Unreadable data falls through to the demo data below
  }

  const seeded = demoSurveys.map(survey => ({ ...survey }))
  save(seeded)
  return seeded
}

export const db = {
  // Newest first
  getSurveys: (): Survey[] => {
    return [...load()].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
  },

  addSurvey: (survey: Omit<Survey, 'id' | 'timestamp'>): Survey => {
    const surveys = load()
    const isDuplicate = surveys.some(
      existing => existing.name.trim().toLowerCase() === survey.name.trim().toLowerCase()
    )

    if (isDuplicate) {
      throw new Error('This name has already been submitted. Each user can only vote once.')
    }

    const newSurvey: Survey = {
      ...survey,
      name: survey.name.trim(),
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
    }
    save([...surveys, newSurvey])
    return newSurvey
  },

  getStats: (): SurveyStats => {
    const surveys = load()
    return {
      residential: surveys.filter(s => s.course === 'residential').length,
      commercial: surveys.filter(s => s.course === 'commercial').length,
      industrial: surveys.filter(s => s.course === 'industrial').length,
      total: surveys.length,
    }
  },

  // Replace everything with the original sample responses
  resetDemoData: () => {
    save(demoSurveys.map(survey => ({ ...survey })))
  },
}
