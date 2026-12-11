const configuredApiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')
const apiBaseUrl = import.meta.env.DEV ? '' : configuredApiBaseUrl
const publicApiUrl = `${apiBaseUrl}/api/v1/public`
const adminApiUrl = `${apiBaseUrl}/api/v1/admin`

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function fetchPublicResource(path, signal) {
  const response = await fetch(`${publicApiUrl}${path}`, { signal })
  if (!response.ok) {
    throw new ApiError(`HTTP ${response.status}`, response.status)
  }

  const payload = await response.json()
  return payload?.data ?? payload
}

export async function fetchAdminResource(path, { apiKey, method = 'GET', body, signal } = {}) {
  const response = await fetch(`${adminApiUrl}${path}`, {
    method,
    signal,
    headers: {
      'X-API-Key': apiKey,
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })

  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    const message = payload?.error?.message || `Request gagal (HTTP ${response.status})`
    throw new ApiError(message, response.status)
  }

  return payload?.data ?? payload
}

export async function uploadAdminFiles(path, files, { apiKey, signal } = {}) {
  const formData = new FormData()
  files.forEach((file) => formData.append('files', file))

  const response = await fetch(`${adminApiUrl}${path}`, {
    method: 'POST',
    signal,
    headers: { 'X-API-Key': apiKey },
    body: formData,
  })

  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    const message = payload?.error?.message || `Request gagal (HTTP ${response.status})`
    throw new ApiError(message, response.status)
  }

  return payload?.data ?? payload
}

export function resolveMediaUrl(path) {
  if (typeof path !== 'string' || !path.trim()) return ''

  if (/^https?:\/\//i.test(path)) return path
  const mediaPath = path.startsWith('/media/') || path.startsWith('/')
    ? path
    : `/media/${path}`
  return `${apiBaseUrl}${mediaPath}`
}

export function getApiBaseUrl() {
  return configuredApiBaseUrl
}
