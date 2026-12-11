import { useEffect, useState } from 'react'
import { fetchPublicResource } from '../services/portfolioApi'

const endpoints = {
  profile: '/profile',
  projects: '/projects',
  skills: '/skills',
  experience: '/experiences',
  socials: '/socials',
}

const initialPortfolio = {
  profile: null,
  projects: [],
  categories: [],
  skills: [],
  experience: [],
  socials: [],
}

export default function usePortfolio(retryKey) {
  const [portfolio, setPortfolio] = useState(initialPortfolio)
  const [apiState, setApiState] = useState('loading')
  const [apiErrors, setApiErrors] = useState([])

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadPortfolio() {
      setApiState('loading')
      setApiErrors([])

      const entries = Object.entries(endpoints)
      const results = await Promise.allSettled(
        entries.map(([, path]) => fetchPublicResource(path, controller.signal)),
      )

      if (!active) return

      const nextPortfolio = { ...initialPortfolio }
      const errors = []

      results.forEach((result, index) => {
        const [key, path] = entries[index]
        if (result.status === 'rejected') {
          if (result.reason?.name !== 'AbortError') {
            errors.push(`${path} (${result.reason?.message || 'gagal dimuat'})`)
          }
          return
        }

        const data = result.value
        if (key === 'skills') {
          nextPortfolio.categories = Array.isArray(data?.categories) ? data.categories : []
          nextPortfolio.skills = Array.isArray(data?.items) ? data.items : []
        } else if (key === 'profile') {
          nextPortfolio.profile = data || null
        } else {
          nextPortfolio[key] = Array.isArray(data) ? data : []
        }
      })

      setPortfolio(nextPortfolio)
      setApiErrors(errors)
      setApiState(errors.length === 0 ? 'connected' : errors.length === entries.length ? 'offline' : 'partial')
    }

    loadPortfolio().catch((error) => {
      if (!active || error.name === 'AbortError') return
      setApiErrors([error.message || 'Koneksi API gagal'])
      setApiState('offline')
    })

    return () => {
      active = false
      controller.abort()
    }
  }, [retryKey])

  return { portfolio, apiState, apiErrors }
}
