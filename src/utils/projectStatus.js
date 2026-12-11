import { field } from './data'

export function projectStatusLabel(project) {
  const status = String(field(project, 'status', '')).trim()
  const labels = {
    planned: 'Planned',
    'in-progress': 'In Progress',
    completed: 'Completed',
  }
  return labels[status.toLowerCase()] || status.replace(/[-_]/g, ' ')
}
