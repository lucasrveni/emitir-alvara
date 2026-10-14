export interface Filtros {
  busca: string
  tipo: string | null
  uf: string | null
  situacao: 'todos' | 'ativos' | 'inativos'
  valorMin: number | null
  valorMax: number | null
  dataInicio: string
  dataFim: string
}

export function filtrosVazios(): Filtros {
  return {
    busca: '',
    tipo: null,
    uf: null,
    situacao: 'todos',
    valorMin: null,
    valorMax: null,
    dataInicio: '',
    dataFim: '',
  }
}
