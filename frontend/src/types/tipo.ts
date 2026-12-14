export interface TipoAlvara {
  id: number
  nome: string
  descricao: string
  validadeMeses: number
}

export type NovoTipo = Omit<TipoAlvara, 'id'>
