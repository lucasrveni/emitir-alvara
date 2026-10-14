export interface Alvara {
  id: number
  requerente: string
  documento: string // CPF ou CNPJ
  tipo: string
  valorTaxa: number
  dataEmissao: string // formato AAAA-MM-DD
  ativo: boolean
  cep: string
  logradouro: string
  bairro: string
  uf: string
  municipio: string
}

export type NovoAlvara = Omit<Alvara, 'id'>

export const TIPOS_ALVARA = [
  'Funcionamento',
  'Construção',
  'Reforma',
  'Sanitário',
  'Eventos',
  'Publicidade',
]
