import connectDB from '../../../lib/mongodb'
import User from '../../../models/User'
import { signToken, setTokenCookie } from '../../../lib/auth'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    await connectDB()

    const { name, email, password } = req.body

    // Basic validation
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' })
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' })
    }

    // Check if user already exists
    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' })
    }

    // Create user
    const user = await User.create({ name: name.trim(), email: email.toLowerCase().trim(), password })

    // Sign JWT and set cookie
    const token = signToken({ userId: user._id, email: user.email, plan: user.plan })
    setTokenCookie(res, token)

    return res.status(201).json({
      message: 'Account created successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        plan: user.plan,
        createdAt: user.createdAt,
      },
    })
  } catch (error) {
    console.error('Register error:', error)
    if (error.code === 11000) {
      return res.status(409).json({ error: 'Email already in use' })
    }
    if (error.name === 'ValidationError') {
      const msg = Object.values(error.errors).map(e => e.message).join(', ')
      return res.status(400).json({ error: msg })
    }
    return res.status(500).json({ error: 'Server error. Please try again.' })
  }
}
