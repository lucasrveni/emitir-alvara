import axios from 'axios'
import router from '@/router'
import { useAuthStore } from '@/stores/auth'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  timeout: 10000,
})

// Coloca o token em todas as requisições
api.interceptors.request.use((config) => {
  const auth = useAuthStore()
  if (auth.token) {
    config.headers.Authorization = `Bearer ${auth.token}`
  }
  return config
})

// Se a API recusar o token (401/403), encerra a sessão e volta para o login
api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    const status = erro.response?.status
    const ehLogin = erro.config?.url === '/login'
    if ((status === 401 || status === 403) && !ehLogin) {
      const auth = useAuthStore()
      auth.logout()
      router.push({ name: 'login', query: { expirou: '1' } })
    }
    return Promise.reject(erro)
  },
)

// Pega a mensagem de erro que o back-end manda em { erro: '...' }
export function mensagemErro(erro: unknown, padrao: string) {
  if (axios.isAxiosError(erro)) {
    if (!erro.response) return 'Não foi possível conectar com o servidor. Ele está ligado?'
    const msg = (erro.response.data as { erro?: string })?.erro
    if (msg) return msg
  }
  return padrao
}

export default api
