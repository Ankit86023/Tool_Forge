import connectDB from '../../../lib/mongodb'
import User from '../../../models/User'
import { getTokenFromCookie, verifyToken } from '../../../lib/auth'

export default async function handler(req, res) {
  if (req.method !== 'DELETE') return res.status(405).json({ error: 'Method not allowed' })
  
  try {
    const token = getTokenFromCookie(req)
    if (!token) return res.status(401).json({ error: 'Not authenticated' })
    
    const decoded = verifyToken(token)
    if (!decoded) return res.status(401).json({ error: 'Invalid token' })
    
    await connectDB()
    const user = await User.findByIdAndDelete(decoded.userId)
    
    if (!user) return res.status(404).json({ error: 'User not found' })
    
    return res.status(200).json({ message: 'Account deleted successfully' })
  } catch (e) {
    return res.status(500).json({ error: 'Server error' })
  }
}