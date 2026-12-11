export function field(value, name, fallback = '') {
  if (!value) return fallback
  const key = Object.keys(value).find((item) => item.toLowerCase() === name.toLowerCase())
  return key ? value[key] ?? fallback : fallback
}

export function text(value, fallback = '') {
  return typeof value === 'string' && value.trim() ? value : fallback
}
