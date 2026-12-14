import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import authRoutes from './routes/authRoutes.js'
import tiposRoutes from './routes/tiposRoutes.js'
import alvarasRoutes from './routes/alvarasRoutes.js'
import { verifyToken } from './middlewares/verifyToken.js'

const app = express()

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }))
app.use(express.json())

app.get('/', (req, res) => {
  res.json({ mensagem: 'API Emitir Alvará funcionando' })
})

// rotas públicas
app.use('/', authRoutes)

// daqui pra baixo todas as rotas precisam de token
app.use('/tipos', verifyToken, tiposRoutes)
app.use('/alvaras', verifyToken, alvarasRoutes)

app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' })
})

// JSON mal formado no corpo da requisição cai aqui
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido no corpo da requisição' })
  }
  console.error(err)
  res.status(500).json({ erro: 'Erro interno no servidor' })
})

export default app
