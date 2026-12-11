import {
  CVAchievementsSection,
  CVExperienceSection,
  CVFooter,
  CVHeader,
  CVPreferencesSection,
  CVProjectsSection,
  CVSidebar,
  CVSummary,
} from './CVTemplateComponents'

export default function ProfessionalCVTemplate({ model, viewsOnCV, profileImage, websiteUrl, websiteLabel }) {
  return (
    <>
      <CVSidebar model={model} viewsOnCV={viewsOnCV} profileImage={profileImage} />
      <div className="cv-main">
        <div className="cv-main-content">
          <CVHeader model={model} websiteUrl={websiteUrl} websiteLabel={websiteLabel} />
          <CVSummary model={model} />
          <CVExperienceSection model={model} />
          <CVProjectsSection model={model} viewsOnCV={viewsOnCV} />
          <CVAchievementsSection model={model} viewsOnCV={viewsOnCV} />
          <CVPreferencesSection model={model} viewsOnCV={viewsOnCV} />
        </div>
        <CVFooter name={model.name} />
      </div>
    </>
  )
}
