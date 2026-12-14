export interface Alvara {
  id: number
  requerente: string
  documento: string // CPF ou CNPJ
  tipoId: number
  tipoNome: string // vem do JOIN com tipos_alvara
  valorTaxa: number
  dataEmissao: string // formato AAAA-MM-DD
  ativo: boolean
  cep: string
  logradouro: string
  bairro: string
  uf: string
  municipio: string
}

export type NovoAlvara = Omit<Alvara, 'id' | 'tipoNome'>
