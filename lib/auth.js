import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'toolforge-secret-change-in-production'
const JWT_EXPIRES = '7d'

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES })
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch {
    return null
  }
}

export function getTokenFromCookie(req) {
  const cookieHeader = req.headers.cookie || ''
  const cookies = Object.fromEntries(
    cookieHeader.split(';').filter(Boolean).map(c => {
      const [k, ...v] = c.trim().split('=')
      return [k.trim(), v.join('=')]
    })
  )
  return cookies['tf_token'] || null
}

export function setTokenCookie(res, token) {
  res.setHeader(
    'Set-Cookie',
    `tf_token=${token}; HttpOnly; Path=/; Max-Age=${7 * 24 * 3600}; SameSite=Lax${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`
  )
}

export function clearTokenCookie(res) {
  res.setHeader('Set-Cookie', 'tf_token=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax')
}
