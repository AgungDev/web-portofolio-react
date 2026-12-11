import Icon from '../Icon'
import { field } from '../../utils/data'

function SkillGroups({ categories, skills }) {
  const visibleSkills = skills.filter((skill) => field(skill, 'published', true))
  const groups = categories
    .map((category) => ({
      category,
      items: visibleSkills.filter((skill) => {
        const categoryIDs = field(skill, 'categoryIds')
        return Array.isArray(categoryIDs) && categoryIDs.length > 0
          ? categoryIDs.map(String).includes(String(field(category, 'id')))
          : String(field(skill, 'categoryId', '')) === String(field(category, 'id'))
      }),
    }))
    .filter((group) => group.items.length > 0)

  if (groups.length === 0 && visibleSkills.length > 0) {
    groups.push({ category: { name: 'Keahlian' }, items: visibleSkills })
  }

  if (groups.length === 0) {
    return <p className="empty-inline">Keahlian akan ditampilkan di sini.</p>
  }

  return groups.map(({ category, items }) => (
    <div className="skill-group" key={field(category, 'id', field(category, 'name'))}>
      <span className="skill-category">{field(category, 'name', 'Keahlian')}</span>
      <div className="skill-items">
        {items.map((skill) => <span key={field(skill, 'id', field(skill, 'name'))}>{field(skill, 'name')}</span>)}
      </div>
    </div>
  ))
}

export default function AboutSection({ name, bio, profile, categories, skills }) {
  const email = field(profile, 'email')

  return (
    <section className="about-section section-wrap container" id="about">
      <div className="about-label"><span className="section-kicker">02 — ABOUT & TOOLKIT</span><span className="about-line" /></div>
      <div className="about-content row align-items-center g-5">
        <div className="about-copy col-12 col-lg-6">
          <h2>Halo, saya<br /><span>{name}.</span></h2>
          <p>{bio}</p>
          <p className="about-note">Pendekatan saya memadukan rasa ingin tahu, perhatian pada detail, dan teknologi yang tepat untuk setiap tantangan.</p>
          {email && (
            <a className="text-link" href={`mailto:${email}`}>
              Mari berbincang <Icon name="arrow" size={16} />
            </a>
          )}
        </div>
        <div className="skills-panel-col col-12 col-lg-6">
          <div className="skills-panel">
            <div className="skills-panel-head"><span>TOOLKIT / KEAHLIAN</span><Icon name="terminal" size={17} /></div>
            <SkillGroups categories={categories} skills={skills} />
            <div className="skills-footer"><span>BUILT WITH CURIOSITY</span><span>●●●●●</span></div>
          </div>
        </div>
      </div>
    </section>
  )
}
