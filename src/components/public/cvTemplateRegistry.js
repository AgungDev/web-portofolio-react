import ProfessionalCVTemplate from './ProfessionalCVTemplate'
import ModernClassicCVTemplate from './ModernClassicCVTemplate'

const cvTemplateRegistry = Object.freeze({
  professional: { label: 'Default Template', component: ProfessionalCVTemplate },
  'modern-classic': { label: 'Modern Classic', component: ModernClassicCVTemplate },
})

export const cvTemplateOptions = Object.freeze(
  Object.entries(cvTemplateRegistry).map(([id, template]) => ({ id, label: template.label })),
)

export default cvTemplateRegistry
