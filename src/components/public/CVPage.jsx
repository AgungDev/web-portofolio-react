import { useEffect, useState } from 'react'
import { fetchPublicResource, resolveMediaUrl } from '../../services/portfolioApi'
import { field } from '../../utils/data'
import { withBasePath } from '../../utils/routes'
import CVFilters from './CVFilters'
import CVColorPalette from './CVColorPalette'
import cvColorThemes from './cvColorThemes'
import CVTemplate from './CVTemplate'
import { cvTemplateOptions } from './cvTemplateRegistry'
import { createCVModel, cvResources, defaultCategoryID, initialCVData, normalizeCVData, skillsForCategory } from './cvData'
import './cv.css'

function CVLoading() {
  return <main className="cv-state"><span className="cv-state-kicker">CV / PROFESSIONAL TEMPLATE</span><h1>Preparing your CV...</h1></main>
}

function CVError({ message, onRetry }) {
  return (
    <main className="cv-state">
      <span className="cv-state-kicker">CV / UNAVAILABLE</span>
      <h1>CV could not be loaded.</h1>
      <p>{message}</p>
      <button type="button" onClick={onRetry}>Try again</button>
      <a href={withBasePath('/')}>Back to portfolio</a>
    </main>
  )
}

export default function CVPage() {
  const [data, setData] = useState(initialCVData)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryKey, setRetryKey] = useState(0)
  const [selectedCategoryID, setSelectedCategoryID] = useState('')
  const [selectedSkillIDs, setSelectedSkillIDs] = useState([])
  const [selectedTemplateID, setSelectedTemplateID] = useState('')
  const [selectedColorThemeID, setSelectedColorThemeID] = useState(cvColorThemes[0].id)
  const [viewsOnCV, setViewsOnCV] = useState({
    skills: true,
    achievements: true,
    hobbies: true,
    preferences: true,
    projects: true,
  })

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    setLoading(true)
    setError('')

    Promise.all(cvResources.map(([, path]) => fetchPublicResource(path, controller.signal)))
      .then((results) => {
        if (!active) return
        const next = normalizeCVData(results)
        setData(next)
        const categoryID = defaultCategoryID(next.settings, next.categories)
        setSelectedCategoryID(categoryID)
        setSelectedSkillIDs(skillsForCategory(categoryID, next.skills).map((skill) => String(field(skill, 'id'))))
      })
      .catch((requestError) => {
        if (!active || requestError.name === 'AbortError') return
        setError(requestError.message || 'An unexpected error occurred while loading CV data.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [retryKey])

  const model = createCVModel(data, selectedCategoryID, selectedSkillIDs)
  const selectedColorTheme = cvColorThemes.find((theme) => theme.id === selectedColorThemeID) || cvColorThemes[0]
  const configuredTemplateID = String(field(model.settings, 'defaultTemplate', 'professional'))
  const defaultTemplateID = cvTemplateOptions.some((template) => template.id === configuredTemplateID)
    ? configuredTemplateID
    : 'professional'
  const activeTemplateID = selectedTemplateID || defaultTemplateID

  if (loading) return <CVLoading />
  if (error) return <CVError message={error} onRetry={() => setRetryKey((key) => key + 1)} />
  if (!field(model.settings, 'enabled', true)) {
    return (
      <main className="cv-state">
        <span className="cv-state-kicker">CV / UNAVAILABLE</span>
        <h1>The CV feature is currently disabled.</h1>
        <a href={withBasePath('/')}>Back to portfolio</a>
      </main>
    )
  }

  const profileImage = resolveMediaUrl(field(model.profile, 'avatar'))
  const handleCategoryChange = (categoryID) => {
    setSelectedCategoryID(categoryID)
    setSelectedSkillIDs(skillsForCategory(categoryID, data.skills).map((skill) => String(field(skill, 'id'))))
  }
  const handleSkillChange = (skillID, checked) => {
    setSelectedSkillIDs((current) => checked
      ? [...current, skillID]
      : current.filter((id) => id !== skillID))
  }

  return (
    <main className="cv-page">
      <div className="cv-layout">
        <CVFilters
          templates={cvTemplateOptions}
          selectedTemplateID={activeTemplateID}
          onTemplateChange={setSelectedTemplateID}
          categories={data.categories}
          categorySkills={model.categorySkills}
          selectedCategoryID={selectedCategoryID}
          selectedSkillIDs={selectedSkillIDs}
          viewsOnCV={viewsOnCV}
          onCategoryChange={handleCategoryChange}
          onSkillChange={handleSkillChange}
          onViewChange={(key, checked) => setViewsOnCV((current) => ({ ...current, [key]: checked }))}
          onSelectAll={() => setSelectedSkillIDs(model.categorySkills.map((skill) => String(field(skill, 'id'))))}
          onClear={() => setSelectedSkillIDs([])}
          onPrint={() => window.print()}
        />
        <CVTemplate
          model={model}
          viewsOnCV={viewsOnCV}
          colorTheme={selectedColorTheme}
          selectedTemplateID={activeTemplateID}
          profileImage={profileImage}
          websiteUrl={window.location.origin}
          websiteLabel={window.location.host}
        />
        <CVColorPalette
          selectedThemeID={selectedColorThemeID}
          onSelect={setSelectedColorThemeID}
        />
      </div>
    </main>
  )
}
