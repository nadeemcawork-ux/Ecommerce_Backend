const express = require('express')
const validate = require('../middleware/validate')
const { register, login, getProfile } = require('../controllers/authController')
const { protect } = require('../middleware/auth')
const { registerSchema, loginSchema } = require('../validators/userValidators')

const router = express.Router()

router.post('/register', validate(registerSchema), register)
router.post('/login', validate(loginSchema), login)
router.get('/me', protect, getProfile)

module.exports = router