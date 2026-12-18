// Local storage mock database for demo
import { Survey, SurveyStats } from '@/types'

// In the browser, responses are saved in this visitor's localStorage, so every
// new visitor starts empty. On the server (API routes) they stay in memory.
let serverSurveys: Survey[] = []

function load(): Survey[] {
  if (typeof window === 'undefined') return serverSurveys
  try {
    const stored = localStorage.getItem('surveys')
    const parsed = stored ? JSON.parse(stored) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function save(surveys: Survey[]) {
  if (typeof window === 'undefined') {
    serverSurveys = surveys
  } else {
    localStorage.setItem('surveys', JSON.stringify(surveys))
  }
}

export const db = {
  getSurveys: () => {
    return [...load()].reverse()
  },
  
  addSurvey: (survey: Omit<Survey, 'id' | 'timestamp'>) => {
    const surveys = load()
    const isDuplicate = surveys.some(
      existing => existing.name.toLowerCase() === survey.name.toLowerCase()
    )
    
    if (isDuplicate) {
      throw new Error('DUPLICATE_NAME')
    }
    
    const newSurvey: Survey = {
      ...survey,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
    }
    save([...surveys, newSurvey])
    return newSurvey
  },
  
  getStats: (): SurveyStats => {
    const surveys = load()
    let residential = 0
    let commercial = 0
    let industrial = 0
    
    surveys.forEach(survey => {
      if (survey.course === 'residential') residential++
      if (survey.course === 'commercial') commercial++
      if (survey.course === 'industrial') industrial++
    })
    
    return {
      residential: residential,
      commercial: commercial,
      industrial: industrial,
      total: surveys.length,
    }
  },
}