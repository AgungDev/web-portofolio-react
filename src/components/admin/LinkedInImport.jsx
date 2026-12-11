import { useMemo, useRef, useState } from 'react'
import Icon from '../Icon'
import { fetchAdminResource, uploadAdminFiles } from '../../services/portfolioApi'

const expectedFiles = [
  'Positions.csv',
  'Education.csv',
  'Certifications.csv',
  'Skills.csv',
]

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function normalized(value) {
  return String(value || '').trim().toLowerCase()
}

function compositeKey(primary, ...values) {
  const first = normalized(primary)
  return first ? [first, ...values.map(normalized)].join('|') : ''
}

function rowKey(file, row) {
  switch (file.toLowerCase()) {
    case 'positions.csv':
      return compositeKey(row['Company Name'], row.Title)
    case 'education.csv':
      return compositeKey(row['School Name'], row['Degree Name'], row['Field Of Study'])
    case 'certifications.csv':
      return compositeKey(row.Name, row.Authority)
    case 'skills.csv':
      return normalized(row.Name)
    default:
      return ''
  }
}

function itemKey(file, item) {
  switch (file.toLowerCase()) {
    case 'positions.csv':
      return compositeKey(item.Company ?? item.company, item.Role ?? item.role)
    case 'education.csv':
      return compositeKey(item.Institution ?? item.institution, item.Degree ?? item.degree, item.Field ?? item.field)
    case 'certifications.csv':
      return compositeKey(item.Name ?? item.name, item.Issuer ?? item.issuer)
    case 'skills.csv':
      return normalized(item.Name ?? item.name)
    default:
      return ''
  }
}

export default function LinkedInImport({ apiKey, onUnauthorized }) {
  const inputRef = useRef(null)
  const [files, setFiles] = useState([])
  const [previewFiles, setPreviewFiles] = useState([])
  const [importResult, setImportResult] = useState(null)
  const [loadingPreview, setLoadingPreview] = useState(false)
  const [importing, setImporting] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')

  const unsupportedFiles = useMemo(
    () => files.filter((file) => !expectedFiles.some((expected) => expected.toLowerCase() === file.name.toLowerCase())),
    [files],
  )

  function addFiles(fileList) {
    const selected = Array.from(fileList || []).filter((file) => file.name.toLowerCase().endsWith('.csv'))
    setFiles((current) => {
      const byName = new Map(current.map((file) => [file.name.toLowerCase(), file]))
      selected.forEach((file) => byName.set(file.name.toLowerCase(), file))
      return [...byName.values()]
    })
    setPreviewFiles([])
    setImportResult(null)
    setError('')
  }

  function removeFile(name) {
    setFiles((current) => current.filter((file) => file.name !== name))
    setPreviewFiles([])
    setImportResult(null)
  }

  async function runPreview() {
    if (!files.length) {
      setError('Pilih setidaknya satu file CSV untuk melihat pratinjau.')
      return
    }

    setLoadingPreview(true)
    setError('')
    setImportResult(null)
    try {
      const result = await uploadAdminFiles('/linkedin/import-preview', files, { apiKey })
      const previews = Array.isArray(result?.preview) ? result.preview : []
      const resourceByFile = {
        'positions.csv': '/experiences',
        'education.csv': '/education',
        'certifications.csv': '/certificates',
        'skills.csv': '/skills',
      }
      const filesToCheck = [...new Set(previews.map((item) => item.file?.toLowerCase()).filter((name) => resourceByFile[name]))]
      const existingByFile = Object.fromEntries(await Promise.all(filesToCheck.map(async (name) => {
        const data = await fetchAdminResource(resourceByFile[name], { apiKey })
        const items = name === 'skills.csv' ? data?.items : data
        if (!Array.isArray(items)) throw new Error(`Respons data ${resourceByFile[name]} tidak valid.`)
        return [name, new Set(items.map((item) => itemKey(name, item)).filter(Boolean))]
      })))

      setPreviewFiles(previews.map((item) => {
        const name = item.file?.toLowerCase()
        const existing = existingByFile[name]
        return {
          ...item,
          duplicates: (Array.isArray(item.rows) ? item.rows : []).map((row) => {
            const key = rowKey(name, row)
            return Boolean(key && existing?.has(key))
          }),
        }
      }))
    } catch (requestError) {
      if (requestError.status === 401) {
        onUnauthorized()
        return
      }
      setError(requestError.message || 'Gagal membaca pratinjau CSV.')
    } finally {
      setLoadingPreview(false)
    }
  }

  async function runImport() {
    if (!files.length || previewFiles.length === 0) return
    if (unsupportedFiles.length > 0) {
      setError('Impor hanya mendukung Positions.csv, Education.csv, Certifications.csv, dan Skills.csv. Hapus file lain sebelum melanjutkan.')
      return
    }
    if (!window.confirm(`Impor ${files.length} file CSV? Data yang didukung akan dibuat sebagai draft agar bisa ditinjau sebelum dipublikasikan.`)) return

    setImporting(true)
    setError('')
    try {
      const result = await uploadAdminFiles('/linkedin/import', files, { apiKey })
      setImportResult(result)
    } catch (requestError) {
      if (requestError.status === 401) {
        onUnauthorized()
        return
      }
      setError(requestError.message || 'Impor LinkedIn gagal.')
    } finally {
      setImporting(false)
    }
  }

  return (
    <section className="admin-linkedin">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">DATA TOOLS / LINKEDIN</span>
          <h1>Impor <span>LinkedIn CSV.</span></h1>
          <p>Pratinjau file ekspor LinkedIn sebelum menambahkan data ke portofolio.</p>
        </div>
        <span className="admin-import-mark"><Icon name="download" size={20} /> CSV / IMPORT</span>
      </div>

      {error && <div className="alert alert-danger admin-alert" role="alert">{error}</div>}

      <div className="admin-import-layout">
        <div className="admin-import-main">
          <section className="admin-panel admin-upload-panel">
            <div className="admin-panel-heading">
              <div><span className="admin-eyebrow">01 / SOURCE FILES</span><h2>Pilih file ekspor</h2></div>
              <span className="admin-count-chip">{files.length}</span>
            </div>
            <input ref={inputRef} className="visually-hidden" type="file" accept=".csv,text/csv" multiple onChange={(event) => addFiles(event.target.files)} />
            <div
              className={dragging ? 'admin-dropzone is-dragging' : 'admin-dropzone'}
              role="button"
              tabIndex={0}
              onClick={() => inputRef.current?.click()}
              onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') inputRef.current?.click() }}
              onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => { event.preventDefault(); setDragging(false); addFiles(event.dataTransfer.files) }}
            >
              <span className="admin-drop-icon"><Icon name="download" size={22} /></span>
              <b>Tarik file CSV ke sini</b>
              <span>atau <em>pilih file dari komputer</em></span>
              <small>Positions, Education, Certifications, Skills / multi-file</small>
            </div>

            {files.length > 0 && (
              <div className="admin-file-list">
                {files.map((file) => {
                  const supported = expectedFiles.some((expected) => expected.toLowerCase() === file.name.toLowerCase())
                  return (
                    <div className="admin-file-row" key={`${file.name}-${file.lastModified}`}>
                      <span className="admin-file-icon">CSV</span>
                      <span className="admin-file-meta"><b>{file.name}</b><small>{formatSize(file.size)} · {supported ? 'Didukung untuk impor' : 'Hanya tersedia untuk pratinjau'}</small></span>
                      <span className={supported ? 'admin-file-check supported' : 'admin-file-check'}>{supported ? 'READY' : 'CHECK'}</span>
                      <button type="button" onClick={() => removeFile(file.name)} aria-label={`Hapus ${file.name}`}>×</button>
                    </div>
                  )
                })}
              </div>
            )}
            {unsupportedFiles.length > 0 && (
              <div className="admin-import-hint">File tambahan dapat dilihat di pratinjau, tetapi tidak dapat diimpor. Hapus file yang tidak didukung sebelum mengonfirmasi impor.</div>
            )}
            <div className="admin-import-actions">
              <button className="btn admin-primary-button" type="button" onClick={runPreview} disabled={loadingPreview || importing || files.length === 0}>
                {loadingPreview ? <><span className="spinner-border spinner-border-sm" /> Membaca CSV...</> : <>Pratinjau data <Icon name="arrow" size={15} /></>}
              </button>
            </div>
          </section>

          {previewFiles.length > 0 && (
            <section className="admin-panel admin-preview-panel">
              <div className="admin-panel-heading">
                <div><span className="admin-eyebrow">02 / REVIEW DATA</span><h2>Pratinjau file</h2></div>
                <span className="admin-preview-ready"><i /> SIAP DITINJAU</span>
              </div>
              <div className="admin-preview-files">
                {previewFiles.map((item, index) => {
                  const rows = Array.isArray(item.rows) ? item.rows : []
                  const duplicates = Array.isArray(item.duplicates) ? item.duplicates : []
                  const duplicateCount = duplicates.filter(Boolean).length
                  const columns = rows.length > 0 ? Object.keys(rows[0]).slice(0, 5) : []
                  return (
                    <details className="admin-preview-file" key={`${item.file}-${index}`} open={index === 0}>
                      <summary><span className="admin-file-icon">CSV</span><b>{item.file}</b><small>{rows.length === 20 ? '20+' : rows.length} baris pratinjau</small>{duplicateCount > 0 && <span className="admin-duplicate-badge">{duplicateCount} SUDAH ADA</span>}<span className="admin-chevron">⌄</span></summary>
                      {rows.length > 0 ? (
                        <div className="table-responsive">
                          <table className="table admin-table admin-preview-table mb-0">
                            <thead><tr><th>STATUS</th>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead>
                            <tbody>{rows.slice(0, 5).map((row, rowIndex) => <tr key={rowIndex}><td>{duplicates[rowIndex] && <span className="admin-duplicate-badge">SUDAH ADA</span>}</td>{columns.map((column) => <td key={column}>{row[column] || '—'}</td>)}</tr>)}</tbody>
                          </table>
                          {rows.length > 5 && <span className="admin-preview-more">Menampilkan 5 dari {rows.length} baris sampel</span>}
                        </div>
                      ) : <p className="admin-preview-empty">Tidak ada baris data yang dapat ditampilkan.</p>}
                    </details>
                  )
                })}
              </div>
              <div className="admin-import-warning"><Icon name="pulse" size={17} /><span><b>Data diimpor sebagai draft.</b> Tinjau data impor dari editor terkait sebelum dipublikasikan ke halaman portofolio.</span></div>
              <div className="admin-import-actions">
                <button className="btn admin-primary-button" type="button" onClick={runImport} disabled={importing || loadingPreview || unsupportedFiles.length > 0}>
                  {importing ? <><span className="spinner-border spinner-border-sm" /> Mengimpor...</> : <>Konfirmasi impor <Icon name="arrow" size={15} /></>}
                </button>
              </div>
            </section>
          )}

          {importResult && (
            <section className="admin-import-result" role="status">
              <span className="admin-import-result-icon"><Icon name="pulse" size={20} /></span>
              <div><b>Proses impor selesai.</b><p>{importResult.imported ?? 0} baris data berhasil diproses menjadi draft.</p>{Array.isArray(importResult.draftFiles) && <small>File diproses: {[...new Set(importResult.draftFiles)].join(', ') || '—'}</small>}</div>
              <button type="button" onClick={() => { setFiles([]); setPreviewFiles([]); setImportResult(null); if (inputRef.current) inputRef.current.value = '' }}>Impor file lain</button>
            </section>
          )}
        </div>

        <aside className="admin-import-aside">
          <section className="admin-panel">
            <div className="admin-panel-heading"><div><span className="admin-eyebrow">SUPPORTED FILES</span><h2>File yang dapat diimpor</h2></div><Icon name="terminal" size={17} /></div>
            <ul className="admin-supported-files">
              {expectedFiles.map((file) => <li key={file}><span>{file}</span><i /></li>)}
            </ul>
          </section>
          <section className="admin-import-guide">
            <span className="admin-eyebrow">HOW IT WORKS</span>
            <ol>
              <li><b>01</b><span>Pilih satu atau beberapa file CSV dari ekspor LinkedIn.</span></li>
              <li><b>02</b><span>Periksa isi file lewat pratinjau sebelum mengirim.</span></li>
              <li><b>03</b><span>Konfirmasi impor; data dibuat sebagai draft untuk ditinjau.</span></li>
            </ol>
          </section>
        </aside>
      </div>
    </section>
  )
}
