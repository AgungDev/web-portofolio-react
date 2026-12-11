import { field } from '../../utils/data'
import { withBasePath } from '../../utils/routes'

export default function CVFilters({
  templates,
  selectedTemplateID,
  onTemplateChange,
  categories,
  categorySkills,
  selectedCategoryID,
  selectedSkillIDs,
  viewsOnCV,
  onCategoryChange,
  onSkillChange,
  onViewChange,
  onSelectAll,
  onClear,
  onPrint,
}) {
  const cvViews = [
    ['skills', 'Skills & Expertise'],
    ['achievements', 'Achievements'],
    ['hobbies', 'Hobbies'],
    ['preferences', 'Preferences'],
    ['projects', 'Projects'],
  ]

  return (
    <aside className="cv-filter-panel" aria-label="CV filters">
      <div className="cv-filter-toolbar">
        <a className="cv-back-link" href={withBasePath('/')}>← Back to portfolio</a>
        <button className="cv-print-button" type="button" onClick={onPrint}>Print / Save PDF</button>
      </div>
      <label className="cv-role-select">
        <span>CV Template</span>
        <select value={selectedTemplateID} onChange={(event) => onTemplateChange(event.target.value)}>
          {templates.map((template) => <option key={template.id} value={template.id}>{template.label}</option>)}
        </select>
      </label>
      <label className="cv-role-select">
        <span>CV Category</span>
        <select
          value={selectedCategoryID}
          disabled={categories.length <= 1}
          onChange={(event) => onCategoryChange(event.target.value)}
        >
          {categories.map((category) => <option key={field(category, 'id')} value={field(category, 'id')}>{field(category, 'name')}</option>)}
          {categories.length === 0 && <option value="">No skill categories available</option>}
        </select>
      </label>
      <fieldset className="cv-skill-filters">
        <legend>Include skills</legend>
        <div className="cv-skill-filter-actions">
          <button type="button" onClick={onSelectAll}>Select all</button>
          <button type="button" onClick={onClear}>Clear</button>
        </div>
        {categorySkills.length === 0 ? (
          <p>No published skills are available for this category.</p>
        ) : (
          <div className="cv-skill-checkboxes">
            {categorySkills.map((skill) => {
              const id = String(field(skill, 'id'))
              return (
                <label key={id}>
                  <input
                    type="checkbox"
                    checked={selectedSkillIDs.includes(id)}
                    onChange={(event) => onSkillChange(id, event.target.checked)}
                  />
                  {field(skill, 'name')}
                </label>
              )
            })}
          </div>
        )}
        <p className="cv-filter-hint">Uncheck a skill to hide CV entries linked to it.</p>
      </fieldset>
      <fieldset className="cv-view-options" id="views-on-cv" name="views-on-cv">
        <legend>Views on CV</legend>
        <div className="cv-skill-checkboxes">
          {cvViews.map(([key, label]) => (
            <label key={key}>
              <input
                type="checkbox"
                checked={viewsOnCV[key]}
                onChange={(event) => onViewChange(key, event.target.checked)}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
    </aside>
  )
}
