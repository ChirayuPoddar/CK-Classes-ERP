const express = require('express')
const router = express.Router()
const jwt = require('jsonwebtoken')
const crypto = require('crypto')
const User = require('../models/User')
const { verifyToken } = require('../middlewares/authMiddleware')

// Helper: Generate Access and Refresh Tokens
const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { id: user._id, role: user.role, email: user.email },
    process.env.JWT_SECRET || 'fallback_secret',
    { expiresIn: '15m' } // Short-lived access token
  )

  const refreshToken = jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET || 'fallback_secret',
    { expiresIn: '7d' } // Long-lived refresh token
  )

  return { accessToken, refreshToken }
}

// Helper: Configure Cookies
const setCookies = (res, accessToken, refreshToken) => {
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  }

  res.cookie('ck_access_token', accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000 // 15 Minutes
  })

  if (refreshToken) {
    res.cookie('ck_refresh_token', refreshToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 Days
    })
  }
}

// POST: Login Route
router.post('/login', async (req, res, next) => {
  const { email, password } = req.body

  try {
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: { message: 'Email and password are required' }
      })
    }

    const user = await User.findOne({ email })
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        error: { message: 'Invalid email or password' }
      })
    }

    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: { message: 'Invalid email or password' }
      })
    }

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user)

    // Store refresh token in database array
    user.refreshTokens.push(refreshToken)
    await user.save()

    // Send HTTP cookies
    setCookies(res, accessToken, refreshToken)

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName
      }
    })
  } catch (error) {
    next(error)
  }
})

// POST: Refresh Token Route
router.post('/refresh', async (req, res, next) => {
  const refreshToken = req.cookies.ck_refresh_token

  if (!refreshToken) {
    return res.status(401).json({
      success: false,
      error: { message: 'Authentication expired. Please sign in.' }
    })
  }

  try {
    // Verify token structure
    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET || 'fallback_secret')

    // Find user and match token in list
    const user = await User.findById(decoded.id)
    if (!user || !user.isActive || !user.refreshTokens.includes(refreshToken)) {
      return res.status(401).json({
        success: false,
        error: { message: 'Session invalid. Please sign in again.' }
      })
    }

    // Issue a new access token
    const newAccessToken = jwt.sign(
      { id: user._id, role: user.role, email: user.email },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '15m' }
    )

    // Update access token cookie (leave refresh token as is)
    setCookies(res, newAccessToken, null)

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName
      }
    })
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: { message: 'Session session invalid. Please log in again.' }
    })
  }
})

// POST: Logout Route
router.post('/logout', async (req, res, next) => {
  const refreshToken = req.cookies.ck_refresh_token

  try {
    if (refreshToken) {
      // Decode user context if possible
      try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET || 'fallback_secret')
        const user = await User.findById(decoded.id)
        if (user) {
          // Remove this specific refresh token from database array
          user.refreshTokens = user.refreshTokens.filter(t => t !== refreshToken)
          await user.save()
        }
      } catch (err) {
        // Suppress decode error as session might have expired on server
      }
    }

    // Clear cookies on client browser
    res.clearCookie('ck_access_token')
    res.clearCookie('ck_refresh_token')

    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    })
  } catch (error) {
    next(error)
  }
})

// POST: Forgot Password Route
router.post('/forgot-password', async (req, res, next) => {
  const { email } = req.body

  try {
    if (!email) {
      return res.status(400).json({
        success: false,
        error: { message: 'Email address is required' }
      })
    }

    const user = await User.findOne({ email })
    if (!user) {
      // Return 200 to prevent user enumeration attacks in production
      return res.status(200).json({
        success: true,
        message: 'If the email exists, a password reset link has been dispatched.'
      })
    }

    // Generate random token
    const rawResetToken = crypto.randomBytes(32).toString('hex')
    const hashedResetToken = crypto.createHash('sha256').update(rawResetToken).digest('hex')

    // Store in User document
    user.resetPasswordToken = hashedResetToken
    user.resetPasswordExpires = Date.now() + 3600000 // 1 hour validity

    await user.save()

    // Development Console Log link helper
    const resetUrl = `http://localhost:5173/auth/reset-password/${rawResetToken}`
    console.log(`\n========================================`)
    console.log(`PASSWORD RESET URL DISPATCHED FOR ${email}`)
    console.log(`${resetUrl}`)
    console.log(`========================================\n`)

    // Simple status success response
    res.status(200).json({
      success: true,
      message: 'If the email exists, a password reset link has been dispatched.'
    })
  } catch (error) {
    next(error)
  }
})

// POST: Reset Password Route
router.post('/reset-password/:token', async (req, res, next) => {
  const { token } = req.params
  const { password } = req.body

  try {
    if (!password) {
      return res.status(400).json({
        success: false,
        error: { message: 'New password is required' }
      })
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex')

    // Find active user with unexpired reset token
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }
    })

    if (!user) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid or expired password reset link' }
      })
    }

    // Re-hash new password
    const bcrypt = require('bcryptjs')
    const salt = await bcrypt.genSalt(10)
    user.passwordHash = await bcrypt.hash(password, salt)

    // Clear reset records
    user.resetPasswordToken = null
    user.resetPasswordExpires = null
    // Terminate all sessions for security reasons
    user.refreshTokens = []

    await user.save()

    res.status(200).json({
      success: true,
      message: 'Password reset successful. Please login with your new credentials.'
    })
  } catch (error) {
    next(error)
  }
})

// GET: Profile Check (Me) Route
router.get('/me', async (req, res, next) => {
  const accessToken = req.cookies.ck_access_token

  if (!accessToken) {
    return res.status(401).json({
      success: false,
      error: { message: 'Access session expired' }
    })
  }

  try {
    const decoded = jwt.verify(accessToken, process.env.JWT_SECRET || 'fallback_secret')
    const user = await User.findById(decoded.id).select('-passwordHash')

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        error: { message: 'User is inactive or profile does not exist' }
      })
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName
      }
    })
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: { message: 'Access session invalid or expired' }
    })
  }
})

module.exports = router
