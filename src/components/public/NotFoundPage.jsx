import Icon from '../Icon'
import { withBasePath } from '../../utils/routes'

export default function NotFoundPage({ message = 'Halaman yang kamu cari tidak ditemukan.' }) {
  return (
    <main className="not-found-page">
      <div className="not-found-content">
        <span className="not-found-code">ERROR / 404</span>
        <h1>Halaman tidak ditemukan<span>.</span></h1>
        <p>{message}</p>
        <a className="not-found-home" href={withBasePath('/')}>
          Kembali ke beranda <Icon name="arrow" size={15} />
        </a>
        <span className="not-found-mark" aria-hidden="true">404</span>
      </div>
    </main>
  )
}
