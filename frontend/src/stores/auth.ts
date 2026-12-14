import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import api from '@/services/api'

interface Usuario {
  id: number
  nome: string
  email: string
}

const CHAVE_TOKEN = 'emitir-alvara:token'
const CHAVE_USUARIO = 'emitir-alvara:usuario'

// Lê a data de expiração que vem dentro do JWT (parte do meio, em base64)
function tokenExpirado(token: string) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return !payload.exp || payload.exp * 1000 < Date.now()
  } catch {
    return true
  }
}

function lerUsuario(): Usuario | null {
  try {
    const salvo = localStorage.getItem(CHAVE_USUARIO)
    return salvo ? (JSON.parse(salvo) as Usuario) : null
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  // Ao recarregar a página (F5) a sessão volta do localStorage
  const token = ref<string | null>(localStorage.getItem(CHAVE_TOKEN))
  const usuario = ref<Usuario | null>(lerUsuario())

  const autenticado = computed(() => !!token.value && !tokenExpirado(token.value))

  async function login(email: string, senha: string) {
    const { data } = await api.post<{ token: string; usuario: Usuario }>('/login', { email, senha })
    token.value = data.token
    usuario.value = data.usuario
    localStorage.setItem(CHAVE_TOKEN, data.token)
    localStorage.setItem(CHAVE_USUARIO, JSON.stringify(data.usuario))
  }

  function logout() {
    token.value = null
    usuario.value = null
    localStorage.removeItem(CHAVE_TOKEN)
    localStorage.removeItem(CHAVE_USUARIO)
  }

  return { token, usuario, autenticado, login, logout }
})
