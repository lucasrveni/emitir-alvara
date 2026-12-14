import api from './api'
import type { Alvara, NovoAlvara } from '@/types/alvara'
import { filtrosParaQuery, type Filtros } from '@/types/filtros'

export async function listarAlvaras(filtros?: Filtros) {
  const params = filtros ? filtrosParaQuery(filtros) : {}
  const { data } = await api.get<Alvara[]>('/alvaras', { params })
  return data
}

export async function criarAlvara(dados: NovoAlvara) {
  const { data } = await api.post<Alvara>('/alvaras', dados)
  return data
}

export async function atualizarAlvara(id: number, dados: NovoAlvara) {
  const { data } = await api.put<Alvara>(`/alvaras/${id}`, dados)
  return data
}

export async function excluirAlvara(id: number) {
  await api.delete(`/alvaras/${id}`)
}
