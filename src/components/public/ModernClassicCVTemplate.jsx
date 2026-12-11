import {
  CVAchievementsSection,
  CVCertificationsSection,
  CVContactDetails,
  CVEducationSection,
  CVExperienceSection,
  CVFooter,
  CVHobbiesSection,
  CVPreferencesSection,
  CVProfileIdentity,
  CVSection,
  CVSkillsSection,
  CVSummary,
  CVProjectsSection,
} from './CVTemplateComponents'
import './ModernClassicCVTemplate.css'

export default function ModernClassicCVTemplate({ model, viewsOnCV, profileImage, websiteUrl, websiteLabel }) {
  return (
    <>
      <aside className="cv-sidebar cv-template-modern-sidebar">
        <div className="cv-sidebar-content">
          <CVProfileIdentity model={model} profileImage={profileImage} />
          <CVSection title="Contact Me" className="cv-template-modern-contact">
            <CVContactDetails model={model} websiteUrl={websiteUrl} websiteLabel={websiteLabel} />
          </CVSection>
          <CVEducationSection model={model} />
          <CVCertificationsSection model={model} />
          <CVHobbiesSection viewsOnCV={viewsOnCV} />
        </div>
      </aside>
      <div className="cv-main cv-template-modern-main">
        <div className="cv-main-content">
          <CVSummary model={model} title="About Me" />
          <CVExperienceSection model={model} />
          <CVProjectsSection model={model} viewsOnCV={viewsOnCV} />
          <CVSkillsSection model={model} viewsOnCV={viewsOnCV} />
          <CVAchievementsSection model={model} viewsOnCV={viewsOnCV} />
          <CVPreferencesSection model={model} viewsOnCV={viewsOnCV} />
        </div>
        <CVFooter name={model.name} />
      </div>
    </>
  )
}
