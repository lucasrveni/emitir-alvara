import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { publica: true },
    },
    { path: '/', name: 'inicio', component: HomeView },
    { path: '/alvaras', name: 'alvaras', component: () => import('@/views/AlvarasView.vue') },
    { path: '/consulta', name: 'consulta', component: () => import('@/views/ConsultaView.vue') },
    { path: '/tipos', name: 'tipos', component: () => import('@/views/TiposView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

// Toda rota que não for pública exige login (vale também para URL digitada)
router.beforeEach((to) => {
  const auth = useAuthStore()

  if (!to.meta.publica && !auth.autenticado) {
    // se o token venceu, limpa o que sobrou no localStorage
    if (auth.token) auth.logout()
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.name === 'login' && auth.autenticado) {
    return { name: 'inicio' }
  }
})

export default router
