import cvColorThemes from './cvColorThemes'

export default function CVColorPalette({ selectedThemeID, onSelect }) {
  return (
    <aside className="cv-color-panel" aria-label="CV color palette">
      <fieldset className="cv-color-options">
        <legend>Color palette</legend>
        {cvColorThemes.map((theme) => (
          <button
            className="cv-color-option"
            type="button"
            key={theme.id}
            aria-label={`${theme.label} color theme`}
            aria-pressed={selectedThemeID === theme.id}
            onClick={() => onSelect(theme.id)}
            style={{ '--cv-swatch-color': theme.primary }}
          >
            <span className="cv-color-swatch" aria-hidden="true" />
            <span>{theme.label}</span>
          </button>
        ))}
      </fieldset>
    </aside>
  )
}
