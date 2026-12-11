import SectionHeading from './SectionHeading'
import { field } from '../../utils/data'

export default function ExperienceSection({ experiences }) {
  const visibleExperience = experiences.filter((item) => field(item, 'published', true))

  return (
    <section className="experience-section section-wrap container" id="experience">
      <SectionHeading
        index="03"
        label="CAREER PATH"
        title={<>Jejak<br /><span>perjalanan.</span></>}
        description="Pengalaman yang membentuk cara saya berpikir, bekerja, dan menciptakan sesuatu."
        className="experience-heading"
      />
      <div className="timeline">
        {visibleExperience.map((item, index) => (
          <article className="timeline-item" key={field(item, 'id', `${field(item, 'company')}-${index}`)}>
            <span className="timeline-marker">{String(index + 1).padStart(2, '0')}</span>
            <span className="timeline-period">{field(item, 'period', 'Periode')}</span>
            <div className="timeline-detail">
              <h3>{field(item, 'role', 'Peran')}</h3>
              <span className="timeline-company">{field(item, 'company', 'Organisasi')}</span>
              {field(item, 'description') && <p>{field(item, 'description')}</p>}
              {Array.isArray(field(item, 'skillNames')) && field(item, 'skillNames').length > 0 && (
                <div className="tag-list experience-skills">
                  {field(item, 'skillNames').map((skill) => <span key={skill}>{skill}</span>)}
                </div>
              )}
            </div>
            <span className="timeline-location">{field(item, 'location')}</span>
          </article>
        ))}
        {visibleExperience.length === 0 && <p className="empty-inline experience-empty">Pengalaman profesional akan ditampilkan di sini.</p>}
      </div>
    </section>
  )
}
