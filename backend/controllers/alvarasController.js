import db from '../db/mysql.js'

const SELECT_ALVARA = `
  SELECT a.id, a.requerente, a.documento, a.tipo_id AS tipoId, t.nome AS tipoNome,
         a.valor_taxa AS valorTaxa, a.data_emissao AS dataEmissao, a.ativo,
         a.cep, a.logradouro, a.bairro, a.uf, a.municipio
  FROM alvaras a
  JOIN tipos_alvara t ON t.id = a.tipo_id`

// o MySQL devolve o BOOLEAN como 0 ou 1
const converter = (alvara) => ({ ...alvara, ativo: Boolean(alvara.ativo) })

const texto = (valor) => String(valor ?? '').trim()
const dataValida = (data) => /^\d{4}-\d{2}-\d{2}$/.test(data) && !Number.isNaN(Date.parse(data))

function validarAlvara(body) {
  const dados = {
    requerente: texto(body?.requerente),
    documento: texto(body?.documento),
    tipoId: Number(body?.tipoId),
    valorTaxa: Number(body?.valorTaxa),
    dataEmissao: texto(body?.dataEmissao),
    ativo: body?.ativo,
    cep: texto(body?.cep),
    logradouro: texto(body?.logradouro),
    bairro: texto(body?.bairro),
    uf: texto(body?.uf).toUpperCase(),
    municipio: texto(body?.municipio),
  }

  if (dados.requerente.length < 3 || dados.requerente.length > 100) {
    return { erro: 'O requerente deve ter entre 3 e 100 caracteres' }
  }
  const numerosDoc = dados.documento.replace(/\D/g, '').length
  if (numerosDoc !== 11 && numerosDoc !== 14) return { erro: 'Informe um CPF ou CNPJ válido' }
  if (!Number.isInteger(dados.tipoId) || dados.tipoId < 1) return { erro: 'Informe o tipo do alvará' }
  if (body?.valorTaxa === '' || body?.valorTaxa === null || Number.isNaN(dados.valorTaxa) || dados.valorTaxa < 0) {
    return { erro: 'O valor da taxa deve ser um número maior ou igual a zero' }
  }
  if (!dataValida(dados.dataEmissao)) return { erro: 'Data de emissão inválida (use AAAA-MM-DD)' }
  if (typeof dados.ativo !== 'boolean') return { erro: 'O campo ativo deve ser true ou false' }
  if (!/^\d{5}-?\d{3}$/.test(dados.cep)) return { erro: 'CEP inválido' }
  if (!dados.logradouro || dados.logradouro.length > 120) return { erro: 'Informe o logradouro' }
  if (!dados.bairro || dados.bairro.length > 80) return { erro: 'Informe o bairro' }
  if (!/^[A-Z]{2}$/.test(dados.uf)) return { erro: 'UF inválida' }
  if (!dados.municipio || dados.municipio.length > 80) return { erro: 'Informe o município' }

  return { dados }
}

// GET /alvaras?requerente=&tipoId=&uf=&ativo=&dataInicio=&dataFim=&valorMin=&valorMax=
export async function listar(req, res) {
  const { requerente, tipoId, uf, ativo, dataInicio, dataFim, valorMin, valorMax } = req.query
  const condicoes = []
  const params = []

  // o filtro "requerente" também procura no CPF/CNPJ
  if (texto(requerente)) {
    condicoes.push('(a.requerente LIKE ? OR a.documento LIKE ?)')
    params.push(`%${texto(requerente)}%`, `%${texto(requerente)}%`)
  }
  if (tipoId) {
    condicoes.push('a.tipo_id = ?')
    params.push(Number(tipoId))
  }
  if (uf) {
    condicoes.push('a.uf = ?')
    params.push(texto(uf).toUpperCase())
  }
  if (ativo === 'true' || ativo === 'false') {
    condicoes.push('a.ativo = ?')
    params.push(ativo === 'true')
  }
  if (dataInicio) {
    if (!dataValida(dataInicio)) return res.status(400).json({ erro: 'dataInicio inválida' })
    condicoes.push('a.data_emissao >= ?')
    params.push(dataInicio)
  }
  if (dataFim) {
    if (!dataValida(dataFim)) return res.status(400).json({ erro: 'dataFim inválida' })
    condicoes.push('a.data_emissao <= ?')
    params.push(dataFim)
  }
  if (valorMin) {
    condicoes.push('a.valor_taxa >= ?')
    params.push(Number(valorMin))
  }
  if (valorMax) {
    condicoes.push('a.valor_taxa <= ?')
    params.push(Number(valorMax))
  }

  let sql = SELECT_ALVARA
  if (condicoes.length) sql += ' WHERE ' + condicoes.join(' AND ')
  sql += ' ORDER BY a.data_emissao DESC, a.id DESC'

  try {
    const [alvaras] = await db.query(sql, params)
    res.json(alvaras.map(converter))
  } catch (err) {
    console.error(err)
    res.status(500).json({ erro: 'Erro ao listar os alvarás' })
  }
}

async function buscarAlvara(id) {
  const [linhas] = await db.query(`${SELECT_ALVARA} WHERE a.id = ?`, [id])
  return linhas.length ? converter(linhas[0]) : null
}

export async function buscarPorId(req, res) {
  try {
    const alvara = await buscarAlvara(req.params.id)
    if (!alvara) return res.status(404).json({ erro: 'Alvará não encontrado' })
    res.json(alvara)
  } catch (err) {
    console.error(err)
    res.status(500).json({ erro: 'Erro ao buscar o alvará' })
  }
}

export async function cadastrar(req, res) {
  const { erro, dados } = validarAlvara(req.body)
  if (erro) return res.status(400).json({ erro })

  try {
    const [resultado] = await db.query(
      `INSERT INTO alvaras (requerente, documento, tipo_id, valor_taxa, data_emissao, ativo,
                            cep, logradouro, bairro, uf, municipio)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        dados.requerente, dados.documento, dados.tipoId, dados.valorTaxa, dados.dataEmissao, dados.ativo,
        dados.cep, dados.logradouro, dados.bairro, dados.uf, dados.municipio,
      ],
    )
    res.status(201).json(await buscarAlvara(resultado.insertId))
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ erro: 'Tipo de alvará não existe' })
    }
    console.error(err)
    res.status(500).json({ erro: 'Erro ao cadastrar o alvará' })
  }
}

export async function atualizar(req, res) {
  const { erro, dados } = validarAlvara(req.body)
  if (erro) return res.status(400).json({ erro })

  try {
    const [resultado] = await db.query(
      `UPDATE alvaras SET requerente = ?, documento = ?, tipo_id = ?, valor_taxa = ?, data_emissao = ?,
              ativo = ?, cep = ?, logradouro = ?, bairro = ?, uf = ?, municipio = ?
       WHERE id = ?`,
      [
        dados.requerente, dados.documento, dados.tipoId, dados.valorTaxa, dados.dataEmissao, dados.ativo,
        dados.cep, dados.logradouro, dados.bairro, dados.uf, dados.municipio, req.params.id,
      ],
    )
    if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Alvará não encontrado' })
    res.json(await buscarAlvara(req.params.id))
  } catch (err) {
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({ erro: 'Tipo de alvará não existe' })
    }
    console.error(err)
    res.status(500).json({ erro: 'Erro ao atualizar o alvará' })
  }
}

export async function excluir(req, res) {
  try {
    const [resultado] = await db.query('DELETE FROM alvaras WHERE id = ?', [req.params.id])
    if (resultado.affectedRows === 0) return res.status(404).json({ erro: 'Alvará não encontrado' })
    res.json({ mensagem: 'Alvará excluído' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ erro: 'Erro ao excluir o alvará' })
  }
}
