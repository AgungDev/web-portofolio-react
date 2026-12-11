const paths = {
  arrow: <path d="M7 17 17 7M7 7h10v10" />,
  github: <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.7c3-.3 6.1-1.5 6.1-6.8A5.3 5.3 0 0 0 18.8 3 4.9 4.9 0 0 0 18.7 0S17.5-.4 15 1.5a13.5 13.5 0 0 0-7 0C5.5-.4 4.3 0 4.3 0A4.9 4.9 0 0 0 4.2 3a5.3 5.3 0 0 0-1.4 3.6c0 5.3 3.1 6.5 6.1 6.8A3.4 3.4 0 0 0 8 16.1V22" transform="translate(1 1) scale(.9)" />,
  linkedin: <><path d="M4 9v11" /><path d="M4 4v.01" /><path d="M9 20v-6a4 4 0 0 1 8 0v6" /><path d="M9 10v10" /></>,
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></>,
  youtube: <><path d="M22 12s0-4-1-5-3-1-9-1-8 0-9 1-1 5-1 5 0 4 1 5 3 1 9 1 8 0 9-1 1-5 1-5Z" /><path d="m10 9 5 3-5 3z" /></>,
  x: <path d="m5 4 14 16M19 4 5 20" />,
  globe: <><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" /></>,
  facebook: <path d="M14 8h3V4h-3a5 5 0 0 0-5 5v3H6v4h3v4h4v-4h3l1-4h-4V9a1 1 0 0 1 1-1Z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  link: <><path d="M10 13a5 5 0 0 0 7.1 0l3-3A5 5 0 0 0 13 2.9l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.1 0l-3 3a5 5 0 0 0 7.1 7.1l1.7-1.7" /></>,
  shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
  terminal: <><path d="m4 17 6-6-6-6" /><path d="M12 19h8" /></>,
  pulse: <path d="M3 12h4l3-8 4 16 3-8h4" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  download: <><path d="M12 3v12m-5-5 5 5 5-5" /><path d="M5 17v3h14v-3" /></>,
}

const aliases = {
  website: 'globe',
  web: 'globe',
  twitter: 'x',
}

export default function Icon({ name, size = 18 }) {
  const key = String(name || '').trim().toLowerCase().replace(/[\s_-]+/g, '')
  const iconName = aliases[key] || key

  return (
    <svg
      aria-hidden="true"
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[iconName] || paths.arrow}
    </svg>
  )
}
