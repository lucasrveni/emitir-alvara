import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import db from '../db/mysql.js'

const emailValido = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

function gerarToken(usuario) {
  return jwt.sign(
    { id: usuario.id, nome: usuario.nome, email: usuario.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' },
  )
}

export async function login(req, res) {
  const email = String(req.body?.email ?? '').trim().toLowerCase()
  const senha = String(req.body?.senha ?? '')

  if (!email || !senha) {
    return res.status(400).json({ erro: 'Informe e-mail e senha' })
  }

  try {
    const [linhas] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email])
    const usuario = linhas[0]

    // mesma mensagem para e-mail ou senha errados
    if (!usuario || !(await bcrypt.compare(senha, usuario.senha_hash))) {
      return res.status(401).json({ erro: 'E-mail ou senha incorretos' })
    }

    const token = gerarToken(usuario)
    res.json({
      token,
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ erro: 'Erro ao fazer login' })
  }
}

export async function cadastrar(req, res) {
  const nome = String(req.body?.nome ?? '').trim()
  const email = String(req.body?.email ?? '').trim().toLowerCase()
  const senha = String(req.body?.senha ?? '')

  if (nome.length < 3) return res.status(400).json({ erro: 'O nome precisa ter pelo menos 3 letras' })
  if (!emailValido(email)) return res.status(400).json({ erro: 'E-mail inválido' })
  if (senha.length < 6) return res.status(400).json({ erro: 'A senha precisa ter pelo menos 6 caracteres' })

  try {
    const [existe] = await db.query('SELECT id FROM usuarios WHERE email = ?', [email])
    if (existe.length) {
      return res.status(400).json({ erro: 'Já existe um usuário com esse e-mail' })
    }

    const senhaHash = await bcrypt.hash(senha, 10)
    const [resultado] = await db.query(
      'INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)',
      [nome, email, senhaHash],
    )
    res.status(201).json({ id: resultado.insertId, nome, email })
  } catch (err) {
    console.error(err)
    res.status(500).json({ erro: 'Erro ao cadastrar usuário' })
  }
}
