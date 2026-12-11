import Icon from '../Icon'
import { field } from '../../utils/data'

export default function ContactSection({ email, phone, address, socials }) {
  const visibleSocials = socials.filter((social) => field(social, 'published', true))
  const firstSocialUrl = field(visibleSocials[0], 'url', '#home')
  const contactUrl = email ? `mailto:${email}` : phone ? `tel:${phone}` : firstSocialUrl

  return (
    <section className="contact-section section-wrap container" id="contact">
      <div className="contact-orbit orbit-one" /><div className="contact-orbit orbit-two" />
      <div className="contact-inner">
        <span className="section-kicker">04 — LET’S CONNECT</span>
        <h2>Ada ide?<br /><span>Mari wujudkan.</span></h2>
        <p>Terbuka untuk percakapan, kolaborasi, dan tantangan baru.</p>
        <a className="button button-primary btn contact-button" href={contactUrl}>
          {email || phone ? 'Kirim pesan' : 'Terhubung'} <Icon name="arrow" />
        </a>
        {(phone || address) && (
          <div className="contact-details">
            {phone && <a href={`tel:${phone}`}>Telepon: {phone}</a>}
            {address && <span>Alamat: {address}</span>}
          </div>
        )}
        <div className="contact-socials">
          {visibleSocials.map((social) => (
            <a key={field(social, 'id', field(social, 'name'))} href={field(social, 'url', '#')} target="_blank" rel="noreferrer">
              <Icon name={field(social, 'icon', 'link')} size={14} />
              {field(social, 'name')} <Icon name="arrow" size={13} />
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
