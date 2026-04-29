import connectDB from '../../../lib/mongodb'
import User from '../../../models/User'
import { getTokenFromCookie, verifyToken } from '../../../lib/auth'

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
  try {
    const token = getTokenFromCookie(req)
    if (!token) return res.status(401).json({ user: null })
    const decoded = verifyToken(token)
    if (!decoded) return res.status(401).json({ user: null })
    await connectDB()
    const user = await User.findById(decoded.userId)
    if (!user) return res.status(401).json({ user: null })
    return res.status(200).json({
      user: { id: user._id, name: user.name, email: user.email, plan: user.plan, createdAt: user.createdAt }
    })
  } catch (e) {
    return res.status(500).json({ user: null })
  }
}
