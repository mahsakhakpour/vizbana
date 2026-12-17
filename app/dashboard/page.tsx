'use client'

import { useQuery, useQueryClient } from '@tanstack/react-query'
import { db } from '@/lib/db'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import PieChart from '@/components/charts/PieChart'
import { SurveyStats, Survey } from '@/types'
import { Users, BarChart3, PieChart as PieChartIcon } from 'lucide-react'
import ExportButton from '@/components/ExportButton'
import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

// Dynamic import for map to avoid SSR issues
const ProjectDistributionMap = dynamic<{ locations: any[] }>(
  () => import('@/components/ProjectDistributionMap').then(mod => mod.default),
  { 
    ssr: false,
    loading: () => (
      <div style={{ height: '450px', background: '#f0f0f0', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: '#666' }}>Loading map...</p>
      </div>
    )
  }
)

export default function DashboardPage() {
  const [isClient, setIsClient] = useState(false)
  const queryClient = useQueryClient()
  const { data: stats, isLoading } = useQuery<SurveyStats>({
    queryKey: ['stats'],
    queryFn: () => db.getStats(),
  })

  const { data: surveys } = useQuery<Survey[]>({
    queryKey: ['surveys'],
    queryFn: () => db.getSurveys(),
  })

  const handleResetDemo = () => {
    if (!window.confirm('Replace all responses in this browser with the original demo data?')) return
    db.resetDemoData()
    queryClient.invalidateQueries({ queryKey: ['surveys'] })
    queryClient.invalidateQueries({ queryKey: ['stats'] })
  }

  useEffect(() => {
    setIsClient(true)
  }, [])

  const statsCards = [
    { title: 'Total Clients', value: stats?.total || 0, icon: Users, color: 'bg-blue-500' },
    { title: 'Residential Projects', value: stats?.residential || 0, icon: BarChart3, color: 'bg-blue-500' },
    { title: 'Commercial Projects', value: stats?.commercial || 0, icon: BarChart3, color: 'bg-green-500' },
    { title: 'Industrial Projects', value: stats?.industrial || 0, icon: BarChart3, color: 'bg-yellow-500' },
  ]

  const percentages = stats && stats.total > 0 ? {
    residential: ((stats.residential / stats.total) * 100).toFixed(1),
    commercial: ((stats.commercial / stats.total) * 100).toFixed(1),
    industrial: ((stats.industrial / stats.total) * 100).toFixed(1),
  } : null

  const locations = (surveys || [])
    .filter(survey => survey.lat && survey.lng)
    .map(survey => ({
      id: survey.id,
      name: survey.name,
      projectType: survey.course,
      lat: survey.lat!,
      lng: survey.lng!,
      address: survey.address || ''
    }))

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center"
      >
        <div>
          <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Client feedback statistics and insights
          </p>
        </div>
        <ExportButton />
      </motion.div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
        <p>
          <span className="font-semibold">Demo with made-up data.</span>{' '}
          Responses you submit are saved only in this browser.
        </p>
        <button
          onClick={handleResetDemo}
          className="rounded-md border border-amber-300 bg-white px-3 py-1.5 font-medium text-amber-900 transition hover:bg-amber-100 dark:border-amber-700 dark:bg-transparent dark:text-amber-200 dark:hover:bg-amber-900"
        >
          Reset demo data
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((card, index) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{card.title}</p>
                    <p className="text-3xl font-bold mt-2">{card.value}</p>
                  </div>
                  <div className={`p-3 rounded-full ${card.color} bg-opacity-10`}>
                    <card.icon className={`h-6 w-6 ${card.color.replace('bg-', 'text-')}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Project Distribution Map
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isClient && <ProjectDistributionMap locations={locations} />}
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid gap-8 md:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChartIcon className="h-5 w-5" />
                Project Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                </div>
              ) : stats && stats.total > 0 ? (
                <>
                  <PieChart data={stats} />
                  <div className="mt-6 space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Residential</span>
                        <span>{percentages?.residential}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${percentages?.residential}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Commercial</span>
                        <span>{percentages?.commercial}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-green-500 rounded-full" style={{ width: `${percentages?.commercial}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Industrial</span>
                        <span>{percentages?.industrial}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-yellow-500 rounded-full" style={{ width: `${percentages?.industrial}%` }} />
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-center text-gray-500 py-8">No data available</p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Quick Stats</CardTitle>
            </CardHeader>
            <CardContent>
              {stats && stats.total > 0 ? (
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                    <p className="text-sm text-blue-600 dark:text-blue-400">Most Popular</p>
                    <p className="text-2xl font-bold mt-1">
                      {stats.residential >= stats.commercial && stats.residential >= stats.industrial && 'Residential'}
                      {stats.commercial > stats.residential && stats.commercial >= stats.industrial && 'Commercial'}
                      {stats.industrial > stats.residential && stats.industrial > stats.commercial && 'Industrial'}
                    </p>
                  </div>
                  <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                    <p className="text-sm text-green-600 dark:text-green-400">Total Responses</p>
                    <p className="text-2xl font-bold mt-1">{stats.total} clients</p>
                  </div>
                  <div className="p-4 bg-purple-50 dark:bg-purple-950 rounded-lg">
                    <p className="text-sm text-purple-600 dark:text-purple-400">Locations Mapped</p>
                    <p className="text-2xl font-bold mt-1">{locations.length} locations</p>
                  </div>
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">Submit feedback to see stats</p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}