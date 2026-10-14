import axios from 'axios'

export interface Estado {
  sigla: string
  nome: string
}

export interface EnderecoCep {
  logradouro: string
  bairro: string
  localidade: string
  uf: string
  erro?: boolean | string
}

const ibge = axios.create({
  baseURL: 'https://servicodados.ibge.gov.br/api/v1/localidades',
  timeout: 10000,
})

export async function buscarEstados(): Promise<Estado[]> {
  const { data } = await ibge.get<Estado[]>('/estados', { params: { orderBy: 'nome' } })
  return data.map((estado) => ({ sigla: estado.sigla, nome: estado.nome }))
}

export async function buscarMunicipios(uf: string): Promise<string[]> {
  const { data } = await ibge.get<{ nome: string }[]>(`/estados/${uf}/municipios`, {
    params: { orderBy: 'nome' },
  })
  return data.map((municipio) => municipio.nome)
}

// Retorna null quando o CEP tem formato válido mas não existe
export async function buscarCep(cep: string): Promise<EnderecoCep | null> {
  const { data } = await axios.get<EnderecoCep>(`https://viacep.com.br/ws/${cep}/json/`, {
    timeout: 10000,
  })
  return data.erro ? null : data
}
