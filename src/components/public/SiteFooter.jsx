export default function SiteFooter({ name, year }) {
  return (
    <footer className="site-footer container">
      <a className="footer-brand" href="#home">A<span>.</span></a>
      <span>DIRANCANG DENGAN NIAT BAIK<span className="footer-accent">.</span></span>
      <span>© {year} {name.toUpperCase()}</span>
    </footer>
  )
}
