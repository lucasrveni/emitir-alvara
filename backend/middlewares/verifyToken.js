import jwt from 'jsonwebtoken'

// Confere o token enviado no cabeçalho Authorization: Bearer <token>
export function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization

  if (!authHeader) {
    return res.status(401).json({ erro: 'Token não enviado' })
  }

  const [tipo, token] = authHeader.split(' ')
  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ erro: 'Cabeçalho de autorização mal formado' })
  }

  try {
    const dados = jwt.verify(token, process.env.JWT_SECRET)
    req.usuario = { id: dados.id, nome: dados.nome, email: dados.email }
    next()
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ erro: 'Token expirado, faça login novamente' })
    }
    return res.status(401).json({ erro: 'Token inválido' })
  }
}
