import { field, text } from '../../utils/data'

export const initialCVData = {
  settings: null,
  profile: null,
  categories: [],
  skills: [],
  experiences: [],
  education: [],
  projects: [],
  certificates: [],
  achievements: [],
}

export const cvResources = [
  ['settings', '/cv/settings'],
  ['profile', '/profile'],
  ['skills', '/skills'],
  ['experiences', '/experiences'],
  ['education', '/education'],
  ['projects', '/projects'],
  ['certificates', '/certificates'],
  ['achievements', '/achievements'],
]

export function normalizeCVData(results) {
  const data = { ...initialCVData }
  results.forEach((result, index) => {
    const [key] = cvResources[index]
    if (key === 'skills') {
      data.categories = Array.isArray(result?.categories) ? result.categories : []
      data.skills = Array.isArray(result?.items) ? result.items : []
    } else if (['experiences', 'education', 'projects', 'certificates', 'achievements'].includes(key)) {
      data[key] = Array.isArray(result) ? result : []
    } else {
      data[key] = result || null
    }
  })
  return data
}

function isIncluded(item) {
  return field(item, 'published', true) && field(item, 'showInCV', true)
}

function sectionEnabled(settings, name) {
  return field(settings, `include${name[0].toUpperCase()}${name.slice(1)}`, true)
}

function limited(items, max) {
  return max > 0 ? items.slice(0, max) : items
}

function skillCategoryIDs(skill) {
  const ids = field(skill, 'categoryIds')
  if (Array.isArray(ids) && ids.length > 0) return ids.map(String)
  const id = field(skill, 'categoryId')
  return id ? [String(id)] : []
}

export function skillsForCategory(categoryID, skills) {
  if (!categoryID) return []
  return skills.filter((skill) => (
    field(skill, 'published', true)
    && skillCategoryIDs(skill).includes(String(categoryID))
  ))
}

export function defaultCategoryID(settings, categories) {
  const defaultRoleID = field(settings, 'defaultTargetRole', '')
  const roles = Array.isArray(field(settings, 'targetRoles')) ? field(settings, 'targetRoles') : []
  const defaultRole = roles.find((role) => field(role, 'id') === defaultRoleID) || roles[0]
  const roleCategoryIDs = field(defaultRole, 'skillCategoryIDs', [])
  if (Array.isArray(roleCategoryIDs)) {
    const configuredCategory = categories.find((category) => roleCategoryIDs.includes(field(category, 'id')))
    if (configuredCategory) return String(field(configuredCategory, 'id'))
  }

  const roleLabel = String(field(defaultRole, 'label', '')).toLowerCase().replace(/[^a-z0-9]/g, '')
  if (roleLabel.length >= 5) {
    const similarCategory = categories.find((category) => {
      const categoryName = String(field(category, 'name', '')).toLowerCase().replace(/[^a-z0-9]/g, '')
      let commonPrefix = 0
      while (commonPrefix < roleLabel.length && commonPrefix < categoryName.length && roleLabel[commonPrefix] === categoryName[commonPrefix]) {
        commonPrefix += 1
      }
      return commonPrefix >= 5
    })
    if (similarCategory) return String(field(similarCategory, 'id'))
  }

  return String(field(categories[0], 'id', ''))
}

function matchesSelectedSkills(item, selectedSkillIDs) {
  const itemSkillIDs = field(item, 'skillIds', [])
  return Array.isArray(itemSkillIDs) && itemSkillIDs.some((id) => selectedSkillIDs.includes(String(id)))
}

function skillNamesForItem(item, selectedSkills) {
  const itemSkillIDs = field(item, 'skillIds', [])
  if (!Array.isArray(itemSkillIDs)) return []
  const selectedIDs = new Set(itemSkillIDs.map(String))
  return selectedSkills
    .filter((skill) => selectedIDs.has(String(field(skill, 'id'))))
    .map((skill) => field(skill, 'name'))
}

function addMatchingSkillNames(items, selectedSkills) {
  return items.map((item) => ({
    ...item,
    cvSkillNames: skillNamesForItem(item, selectedSkills),
  }))
}

export function createCVModel(data, selectedCategoryID, selectedSkillIDs) {
  const settings = data.settings || {}
  const profile = data.profile || {}
  const selectedCategory = data.categories.find((category) => String(field(category, 'id')) === selectedCategoryID)
  const categorySkills = skillsForCategory(selectedCategoryID, data.skills)
  const selectedSkills = categorySkills.filter((skill) => selectedSkillIDs.includes(String(field(skill, 'id'))))
  const filterContent = (items) => items.filter(isIncluded).filter((item) => matchesSelectedSkills(item, selectedSkillIDs))
  const filterProjects = (items) => items
    .filter((item) => field(item, 'published', true))
    .filter((item) => String(field(item, 'status', '')).trim().toLowerCase() === 'completed')
    .filter((item) => matchesSelectedSkills(item, selectedSkillIDs))
  const addSkillNames = (items) => addMatchingSkillNames(items, selectedSkills)

  return {
    settings,
    profile,
    selectedCategory,
    categorySkills,
    selectedSkills,
    name: text(field(profile, 'name'), 'Your Name'),
    roleHeadline: text(field(profile, 'headline'), field(profile, 'role')),
    summary: text(field(profile, 'bio'), field(profile, 'headline')),
    showSummary: sectionEnabled(settings, 'summary'),
    showSkills: sectionEnabled(settings, 'skills'),
    showExperience: sectionEnabled(settings, 'experience'),
    showEducation: sectionEnabled(settings, 'education'),
    showProjects: sectionEnabled(settings, 'projects'),
    showCertificates: sectionEnabled(settings, 'certificates'),
    showAchievements: sectionEnabled(settings, 'achievements'),
    experiences: addSkillNames(filterContent(data.experiences)),
    education: filterContent(data.education),
    projects: addSkillNames(limited(filterProjects(data.projects), Number(field(settings, 'maxProjects', 0)))),
    certificates: addSkillNames(limited(filterContent(data.certificates), Number(field(settings, 'maxCertificates', 0)))),
    achievements: addSkillNames(limited(filterContent(data.achievements), Number(field(settings, 'maxAchievements', 0)))),
  }
}
