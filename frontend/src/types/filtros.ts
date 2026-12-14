export interface Filtros {
  requerente: string
  tipoId: number | null
  uf: string | null
  situacao: 'todos' | 'ativos' | 'inativos'
  valorMin: number | null
  valorMax: number | null
  dataInicio: string
  dataFim: string
}

export function filtrosVazios(): Filtros {
  return {
    requerente: '',
    tipoId: null,
    uf: null,
    situacao: 'todos',
    valorMin: null,
    valorMax: null,
    dataInicio: '',
    dataFim: '',
  }
}

// Monta a query string que a API espera (só manda o que foi preenchido)
export function filtrosParaQuery(f: Filtros) {
  const params: Record<string, string | number> = {}
  const requerente = (f.requerente ?? '').trim()
  if (requerente) params.requerente = requerente
  if (f.tipoId) params.tipoId = f.tipoId
  if (f.uf) params.uf = f.uf
  if (f.situacao === 'ativos') params.ativo = 'true'
  if (f.situacao === 'inativos') params.ativo = 'false'
  if (f.valorMin !== null) params.valorMin = f.valorMin
  if (f.valorMax !== null) params.valorMax = f.valorMax
  if (f.dataInicio) params.dataInicio = f.dataInicio
  if (f.dataFim) params.dataFim = f.dataFim
  return params
}
