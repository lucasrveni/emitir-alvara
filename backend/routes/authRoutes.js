import { Router } from 'express'
import { login, cadastrar } from '../controllers/authController.js'

const router = Router()

router.post('/login', login)
router.post('/usuarios', cadastrar)

export default router
