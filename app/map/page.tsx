'use client'

import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/Card'
import { Survey } from '@/types'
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

export default function MapPage() {
  const [isClient, setIsClient] = useState(false)

  const { data: surveys } = useQuery<Survey[]>({
    queryKey: ['surveys'],
    queryFn: async () => {
      const res = await fetch('/api/surveys')
      return res.json()
    },
  })

  useEffect(() => {
    setIsClient(true)
  }, [])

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
      >
        <h1 className="text-3xl font-bold">Project Map</h1>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardContent className="p-6">
            {isClient && <ProjectDistributionMap locations={locations} />}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
