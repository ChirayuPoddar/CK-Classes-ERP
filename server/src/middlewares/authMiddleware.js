const jwt = require('jsonwebtoken')

const verifyToken = (req, res, next) => {
  let token = req.cookies.ck_access_token || req.cookies[process.env.JWT_COOKIE_NAME || 'ck_session_token']

  if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1]
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: { message: 'Authentication session expired. Please sign in again.' },
    })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret')
    req.user = decoded
    next()
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: { message: 'Invalid authentication session. Please sign in again.' },
    })
  }
}

const roleGuard = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: { message: 'Access denied. You do not have permissions for this action.' },
      })
    }
    next()
  }
}

module.exports = { verifyToken, roleGuard }
