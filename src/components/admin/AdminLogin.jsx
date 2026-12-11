import { useState } from 'react'
import Icon from '../Icon'
import { withBasePath } from '../../utils/routes'

export default function AdminLogin({ onLogin, busy, error }) {
  const [password, setPassword] = useState('')

  function submit(event) {
    event.preventDefault()
    onLogin(password)
  }

  return (
    <main className="admin-login-page">
      <a className="admin-back-link" href={withBasePath('/')}>← Kembali ke portofolio</a>
      <section className="admin-login-card">
        <a className="admin-logo" href={withBasePath('/')} aria-label="Kembali ke portofolio">A<span>.</span></a>
        <span className="admin-eyebrow">RUANG KERJA / PRIVATE ACCESS</span>
        <h1>Selamat datang<br /><span>kembali.</span></h1>
        <p>Masuk untuk mengelola konten portofolio Anda.</p>
        <form onSubmit={submit}>
          <label htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            className="form-control admin-input"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Masukkan password"
            required
            autoFocus
          />
          {error && <div className="admin-login-error" role="alert">{error}</div>}
          <button className="btn admin-primary-button w-100" type="submit" disabled={busy || !password}>
            {busy ? 'Memeriksa akses...' : 'Masuk ke dashboard'}
            {!busy && <Icon name="arrow" size={16} />}
          </button>
        </form>
        <div className="admin-login-foot"><span><i /> KONEKSI TERENKRIPSI</span><span>SESSION ONLY</span></div>
      </section>
      <span className="admin-login-coordinate">AUTH / 01</span>
    </main>
  )
}
