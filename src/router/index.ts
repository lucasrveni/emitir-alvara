import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'inicio', component: HomeView },
    { path: '/alvaras', name: 'alvaras', component: () => import('@/views/AlvarasView.vue') },
    { path: '/consulta', name: 'consulta', component: () => import('@/views/ConsultaView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

export default router
