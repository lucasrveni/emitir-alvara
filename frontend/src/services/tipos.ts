import api from './api'
import type { NovoTipo, TipoAlvara } from '@/types/tipo'

export async function listarTipos(nome = '') {
  const params = nome ? { nome } : {}
  const { data } = await api.get<TipoAlvara[]>('/tipos', { params })
  return data
}

export async function criarTipo(dados: NovoTipo) {
  const { data } = await api.post<TipoAlvara>('/tipos', dados)
  return data
}

export async function atualizarTipo(id: number, dados: NovoTipo) {
  const { data } = await api.put<TipoAlvara>(`/tipos/${id}`, dados)
  return data
}

export async function excluirTipo(id: number) {
  await api.delete(`/tipos/${id}`)
}
