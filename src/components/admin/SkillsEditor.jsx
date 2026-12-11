import { useEffect, useState } from 'react'
import { fetchAdminResource } from '../../services/portfolioApi'
import { field } from '../../utils/data'
import Icon from '../Icon'

const emptyForm = { ID: '', Name: '', CategoryID: '', CategoryIDs: [], Level: 0, Published: true, SortOrder: 0 }

export default function SkillsEditor({ apiKey, onUnauthorized }) {
  const [categories, setCategories] = useState([])
  const [skills, setSkills] = useState([])
  const [categoryName, setCategoryName] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    fetchAdminResource('/skills', { apiKey, signal: controller.signal })
      .then((data) => {
        if (!active) return
        setCategories(Array.isArray(data?.categories) ? data.categories : [])
        setSkills(Array.isArray(data?.items) ? data.items : [])
      })
      .catch((requestError) => {
        if (!active || requestError.name === 'AbortError') return
        if (requestError.status === 401) return onUnauthorized()
        setError(requestError.message || 'Gagal memuat keahlian.')
      })
      .finally(() => { if (active) setLoading(false) })

    return () => {
      active = false
      controller.abort()
    }
  }, [apiKey, onUnauthorized, reloadKey])

  function reload() {
    setError('')
    setLoading(true)
    setReloadKey((key) => key + 1)
  }

  async function addCategory(event) {
    event.preventDefault()
    setError('')
    try {
      await fetchAdminResource('/skills/categories', { apiKey, method: 'POST', body: { Name: categoryName } })
      setCategoryName('')
      reload()
    } catch (requestError) {
      if (requestError.status === 401) return onUnauthorized()
      setError(requestError.message || 'Gagal menambah kategori.')
    }
  }

  function startEdit(skill) {
    const categoryIDs = field(skill, 'categoryIds')
    const selectedCategoryIDs = Array.isArray(categoryIDs) && categoryIDs.length > 0
      ? categoryIDs.map(String)
      : [String(field(skill, 'categoryId', ''))].filter(Boolean)
    setEditing(true)
    setForm({
      ID: field(skill, 'id'),
      Name: field(skill, 'name'),
      CategoryID: selectedCategoryIDs[0] || '',
      CategoryIDs: selectedCategoryIDs,
      Level: field(skill, 'level', 0),
      Published: field(skill, 'published', true),
      SortOrder: field(skill, 'sortOrder', 0),
    })
  }

  async function saveSkill(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    const body = {
      ID: form.ID,
      Name: form.Name,
      CategoryID: form.CategoryIDs[0] || form.CategoryID,
      CategoryIDs: form.CategoryIDs,
      Level: Number(form.Level) || 0,
      Published: Boolean(form.Published),
      SortOrder: Number(form.SortOrder) || 0,
    }
    try {
      await fetchAdminResource(editing ? `/skills/items/${encodeURIComponent(form.ID)}` : '/skills/items', {
        apiKey,
        method: editing ? 'PUT' : 'POST',
        body,
      })
      setForm(emptyForm)
      setEditing(false)
      reload()
    } catch (requestError) {
      if (requestError.status === 401) return onUnauthorized()
      setError(requestError.message || 'Gagal menyimpan keahlian.')
    } finally {
      setSaving(false)
    }
  }

  async function deleteItem(skill) {
    if (!window.confirm(`Hapus keahlian "${field(skill, 'name')}"?`)) return
    setError('')
    try {
      await fetchAdminResource(`/skills/items/${encodeURIComponent(field(skill, 'id'))}`, { apiKey, method: 'DELETE' })
      reload()
    } catch (requestError) {
      if (requestError.status === 401) return onUnauthorized()
      setError(requestError.message || 'Gagal menghapus keahlian.')
    }
  }

  async function deleteCategory(category) {
    if (!window.confirm(`Hapus kategori "${field(category, 'name')}"? Keahlian di kategori ini juga akan dihapus.`)) return
    setError('')
    try {
      await fetchAdminResource(`/skills/categories/${encodeURIComponent(field(category, 'id'))}`, { apiKey, method: 'DELETE' })
      reload()
    } catch (requestError) {
      if (requestError.status === 401) return onUnauthorized()
      setError(requestError.message || 'Gagal menghapus kategori.')
    }
  }

  return (
    <section className="admin-resource">
      <div className="admin-page-heading">
        <div><span className="admin-eyebrow">CONTENT / SKILLS</span><h1>Kelola <span>keahlian.</span></h1><p>Atur kategori dan keahlian yang tampil di profil.</p></div>
      </div>
      {error && <div className="alert alert-danger admin-alert" role="alert">{error}</div>}
      <div className="admin-skills-layout">
        <section className="admin-panel admin-skill-form">
          <div className="admin-panel-heading"><div><span className="admin-eyebrow">{editing ? 'EDIT SKILL' : 'NEW SKILL'}</span><h2>{editing ? 'Perbarui keahlian' : 'Tambah keahlian'}</h2></div><Icon name="terminal" size={18} /></div>
          <form onSubmit={saveSkill}>
            <label className="admin-form-field"><span>Nama keahlian <b>*</b></span><input className="form-control" required value={form.Name} onChange={(event) => setForm((current) => ({ ...current, Name: event.target.value }))} /></label>
            <fieldset className="admin-form-field admin-category-checkboxes">
              <legend>Kategori <b>*</b></legend>
              <div className="admin-category-options">
                {categories.map((category) => {
                  const categoryID = String(field(category, 'id'))
                  const checked = form.CategoryIDs.includes(categoryID)
                  return (
                    <label className="admin-checkbox-label" key={categoryID}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(event) => setForm((current) => {
                          const nextIDs = event.target.checked
                            ? [...current.CategoryIDs, categoryID]
                            : current.CategoryIDs.filter((id) => id !== categoryID)
                          return { ...current, CategoryIDs: nextIDs, CategoryID: nextIDs[0] || '' }
                        })}
                      />
                      {field(category, 'name')}
                    </label>
                  )
                })}
              </div>
            </fieldset>
            <label className="admin-form-field"><span>Level (0–100)</span><input className="form-control" type="number" min="0" max="100" value={form.Level} onChange={(event) => setForm((current) => ({ ...current, Level: event.target.value }))} /></label>
            <label className="admin-checkbox-label"><input type="checkbox" checked={Boolean(form.Published)} onChange={(event) => setForm((current) => ({ ...current, Published: event.target.checked }))} /> Tampilkan ke publik</label>
            <div className="admin-modal-actions">
              {editing && <button className="admin-cancel-button" type="button" onClick={() => { setEditing(false); setForm(emptyForm) }}>Batal</button>}
              <button className="btn admin-primary-button" type="submit" disabled={saving || categories.length === 0 || form.CategoryIDs.length === 0}>{saving ? 'Menyimpan...' : editing ? 'Simpan perubahan' : 'Tambah keahlian'} <Icon name="arrow" size={15} /></button>
            </div>
          </form>
        </section>
        <section className="admin-panel admin-category-panel">
          <div className="admin-panel-heading"><div><span className="admin-eyebrow">CATEGORIES</span><h2>Kategori keahlian</h2></div><span className="admin-count-chip">{categories.length}</span></div>
          <form className="admin-category-form" onSubmit={addCategory}>
            <input className="form-control" value={categoryName} onChange={(event) => setCategoryName(event.target.value)} placeholder="Nama kategori baru" aria-label="Nama kategori baru" required />
            <button type="submit" aria-label="Tambah kategori">+</button>
          </form>
          <div className="admin-category-list">
            {categories.map((category) => (
              <div key={field(category, 'id')}><span>{field(category, 'name')}</span><small>{skills.filter((skill) => {
                const categoryIDs = field(skill, 'categoryIds')
                return Array.isArray(categoryIDs)
                  ? categoryIDs.map(String).includes(String(field(category, 'id')))
                  : String(field(skill, 'categoryId', '')) === String(field(category, 'id'))
              }).length} ITEM</small><button type="button" onClick={() => deleteCategory(category)} aria-label={`Hapus kategori ${field(category, 'name')}`}>×</button></div>
            ))}
            {!loading && categories.length === 0 && <p className="admin-empty-copy">Buat kategori untuk mulai menambah keahlian.</p>}
          </div>
        </section>
      </div>
      <section className="admin-panel admin-table-panel admin-skills-table">
        <div className="admin-panel-heading"><div><span className="admin-eyebrow">SKILL INVENTORY</span><h2>{skills.length} keahlian</h2></div>{loading && <span className="spinner-border spinner-border-sm" />}</div>
        <div className="table-responsive">
          <table className="table admin-table align-middle mb-0">
            <thead><tr><th>NAMA</th><th>KATEGORI</th><th>LEVEL</th><th>STATUS</th><th className="text-end">AKSI</th></tr></thead>
            <tbody>{skills.map((skill, index) => {
              const categoryIDs = field(skill, 'categoryIds')
              const selectedCategoryIDs = Array.isArray(categoryIDs) && categoryIDs.length > 0
                ? categoryIDs.map(String)
                : [String(field(skill, 'categoryId', ''))].filter(Boolean)
              const skillCategories = categories.filter((item) => selectedCategoryIDs.includes(String(field(item, 'id'))))
              const published = field(skill, 'published', true)
              return <tr key={field(skill, 'id', index)}><td><strong>{field(skill, 'name')}</strong></td><td>{skillCategories.map((category) => field(category, 'name')).join(', ') || '—'}</td><td>{field(skill, 'level', 0)}%</td><td><span className={published ? 'admin-status published' : 'admin-status draft'}><i />{published ? 'Published' : 'Draft'}</span></td><td className="text-end"><button className="admin-row-action" type="button" onClick={() => startEdit(skill)}>Edit</button><button className="admin-row-delete" type="button" onClick={() => deleteItem(skill)}>Hapus</button></td></tr>
            })}</tbody>
          </table>
        </div>
        {!loading && skills.length === 0 && <div className="admin-empty compact"><span>Belum ada keahlian.</span></div>}
      </section>
    </section>
  )
}
