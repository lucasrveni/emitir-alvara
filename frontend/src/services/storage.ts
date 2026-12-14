import { ref } from 'vue'
import type { Alvara, NovoAlvara } from '@/types/alvara'
import { dadosIniciais } from './dadosIniciais'

const CHAVE = 'emitir-alvara:alvaras'

function carregar(): Alvara[] {
  try {
    const salvo = localStorage.getItem(CHAVE)
    // Na primeira vez que o sistema abre ainda não existe nada salvo
    if (salvo === null) return [...dadosIniciais]
    return JSON.parse(salvo) as Alvara[]
  } catch {
    return []
  }
}

function gravar() {
  localStorage.setItem(CHAVE, JSON.stringify(alvaras.value))
}

// Lista única usada pela tela de cadastro e pela tela de consulta
export const alvaras = ref<Alvara[]>(carregar())

function proximoId() {
  return alvaras.value.reduce((maior, a) => Math.max(maior, a.id), 0) + 1
}

export function adicionarAlvara(dados: NovoAlvara): Alvara {
  const novo: Alvara = { ...dados, id: proximoId() }
  alvaras.value.push(novo)
  gravar()
  return novo
}

export function atualizarAlvara(alvara: Alvara) {
  const indice = alvaras.value.findIndex((a) => a.id === alvara.id)
  if (indice === -1) throw new Error('Alvará não encontrado')
  alvaras.value[indice] = { ...alvara }
  gravar()
}

export function excluirAlvara(id: number) {
  alvaras.value = alvaras.value.filter((a) => a.id !== id)
  gravar()
}
