import { useLayoutEffect, useRef, useState } from 'react'
import { field } from '../../utils/data'
import cvTemplateRegistry from './cvTemplateRegistry'

const A4_PAGE_WIDTH_PX = 210 * 96 / 25.4
const A4_PRINTABLE_PAGE_HEIGHT_PX = (297 - 20) * 96 / 25.4

export default function CVTemplate({ model, viewsOnCV, colorTheme, selectedTemplateID, profileImage, websiteUrl, websiteLabel }) {
  const previewRef = useRef(null)
  const documentRef = useRef(null)
  const [pageCount, setPageCount] = useState(1)
  const [previewScale, setPreviewScale] = useState(1)
  const requestedTemplateID = selectedTemplateID || field(model.settings, 'defaultTemplate', 'professional')
  const templateID = Object.prototype.hasOwnProperty.call(cvTemplateRegistry, requestedTemplateID)
    ? requestedTemplateID
    : 'professional'
  const TemplateComponent = cvTemplateRegistry[templateID].component

  useLayoutEffect(() => {
    const previewElement = previewRef.current
    if (!previewElement) return undefined

    const updatePreviewScale = () => {
      const availableWidth = previewElement.getBoundingClientRect().width
      const nextScale = Math.min(1, availableWidth / A4_PAGE_WIDTH_PX)
      setPreviewScale((currentScale) => Math.abs(currentScale - nextScale) < 0.001 ? currentScale : nextScale)
    }

    const observer = new ResizeObserver(updatePreviewScale)
    observer.observe(previewElement)
    updatePreviewScale()

    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const documentElement = documentRef.current
    if (!documentElement) return undefined

    const updatePageCount = () => {
      const sidebarContent = documentElement.querySelector('.cv-sidebar-content')
      const mainContent = documentElement.querySelector('.cv-main-content')
      const footer = documentElement.querySelector('.cv-document-footer')
      if (!sidebarContent || !mainContent || !footer) return

      const documentStyle = getComputedStyle(documentElement)
      const previewScaleValue = Number(documentStyle.getPropertyValue('--cv-preview-scale')) || 1
      const sidebarHeight = sidebarContent.getBoundingClientRect().height / previewScaleValue
      const mainHeight = (mainContent.getBoundingClientRect().height + footer.getBoundingClientRect().height) / previewScaleValue
      const contentHeight = Math.max(sidebarHeight, mainHeight)
      const nextPageCount = Math.max(1, Math.ceil(contentHeight / A4_PRINTABLE_PAGE_HEIGHT_PX - 0.001))
      setPageCount((currentPageCount) => currentPageCount === nextPageCount ? currentPageCount : nextPageCount)
    }

    const observer = new ResizeObserver(updatePageCount)
    const observedSelectors = ['.cv-sidebar-content', '.cv-main-content', '.cv-document-footer']
    observedSelectors.forEach((selector) => {
      const element = documentElement.querySelector(selector)
      if (element) observer.observe(element)
    })
    updatePageCount()

    return () => observer.disconnect()
  }, [templateID])

  return (
    <div
      ref={previewRef}
      className="cv-document-preview"
      style={{
        height: `${pageCount * 297 * previewScale}mm`,
        '--cv-preview-scale': previewScale,
      }}
    >
      <article
        ref={documentRef}
        className={`cv-document cv-template-${templateID}`}
        style={{
          '--cv-page-count': pageCount,
          '--cv-theme-primary': colorTheme.primary,
          '--cv-theme-title': colorTheme.title,
          '--cv-theme-muted': colorTheme.muted,
          '--cv-theme-subtitle': colorTheme.subtitle,
          '--cv-theme-border': colorTheme.border,
          '--cv-theme-sidebar-border': colorTheme.sidebarBorder,
          '--cv-theme-heading': colorTheme.heading,
          '--cv-theme-icon': colorTheme.icon,
          '--cv-theme-hover': colorTheme.hover,
          '--cv-theme-link': colorTheme.link,
          '--cv-theme-strong': colorTheme.strong,
          '--cv-theme-preference': colorTheme.preference,
        }}
      >
        <TemplateComponent
          model={model}
          viewsOnCV={viewsOnCV}
          profileImage={profileImage}
          websiteUrl={websiteUrl}
          websiteLabel={websiteLabel}
        />
      </article>
    </div>
  )
}
