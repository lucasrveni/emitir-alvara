import db from '../db/mysql.js'

const SELECT_TIPO = 'SELECT id, nome, descricao, validade_meses AS validadeMeses FROM tipos_alvara'

function validarTipo(body) {
  const nome = String(body?.nome ?? '').trim()
  const descricao = String(body?.descricao ?? '').trim()
  const validadeMeses = Number(body?.validadeMeses)

  if (nome.length < 3 || nome.length > 60) return { erro: 'O nome deve ter entre 3 e 60 caracteres' }
  if (!descricao || descricao.length > 255) return { erro: 'Informe uma descrição de até 255 caracteres' }
  if (!Number.isInteger(validadeMeses) || validadeMeses < 1 || validadeMeses > 120) {
    return { erro: 'A validade deve ser um número inteiro de 1 a 120 meses' }
  }
  return { dados: { nome, descricao, validadeMeses } }
}

export async function listar(req, res) {
  try {
    const nome = String(req.query.nome ?? '').trim()
    let sql = SELECT_TIPO
    const params = []
    if (nome) {
      sql += ' WHERE nome LIKE ?'
      params.push(`%${nome}%`)
    }
    sql += ' ORDER BY nome'

    const [tipos] = await db.query(sql, params)
    res.json(tipos)
  } catch (err) {
    console.error(err)
    res.status(500).json({ erro: 'Erro ao listar os tipos de alvará' })
  }
}

export async function buscarPorId(req, res) {
  try {
    const [linhas] = await db.query(`${SELECT_TIPO} WHERE id = ?`, [req.params.id])
    if (!linhas.length) return res.status(404).json({ erro: 'Tipo de alvará não encontrado' })
    res.json(linhas[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ erro: 'Erro ao buscar o tipo de alvará' })
  }
}

export async function cadastrar(req, res) {
  const { erro, dados } = validarTipo(req.body)
  if (erro) return res.status(400).json({ erro })

  try {
    const [resultado] = await db.query(
      'INSERT INTO tipos_alvara (nome, descricao, validade_meses) VALUES (?, ?, ?)',
      [dados.nome, dados.descricao, dados.validadeMeses],
    )
    res.status(201).json({ id: resultado.insertId, ...dados })
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ erro: 'Já existe um tipo com esse nome' })
    }
    console.error(err)
    res.status(500).json({ erro: 'Erro ao cadastrar o tipo de alvará' })
  }
}

export async function atualizar(req, res) {
  const { erro, dados } = validarTipo(req.body)
  if (erro) return res.status(400).json({ erro })

  try {
    const [resultado] = await db.query(
      'UPDATE tipos_alvara SET nome = ?, descricao = ?, validade_meses = ? WHERE id = ?',
      [dados.nome, dados.descricao, dados.validadeMeses, req.params.id],
    )
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Tipo de alvará não encontrado' })
    }
    res.json({ id: Number(req.params.id), ...dados })
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ erro: 'Já existe um tipo com esse nome' })
    }
    console.error(err)
    res.status(500).json({ erro: 'Erro ao atualizar o tipo de alvará' })
  }
}

export async function excluir(req, res) {
  try {
    const [resultado] = await db.query('DELETE FROM tipos_alvara WHERE id = ?', [req.params.id])
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Tipo de alvará não encontrado' })
    }
    res.json({ mensagem: 'Tipo de alvará excluído' })
  } catch (err) {
    // chave estrangeira: ainda tem alvará usando esse tipo
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ erro: 'Não é possível excluir: existem alvarás desse tipo' })
    }
    console.error(err)
    res.status(500).json({ erro: 'Erro ao excluir o tipo de alvará' })
  }
}
