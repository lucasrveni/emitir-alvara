<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AppMenu from '@/components/AppMenu.vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

// null deixa o Vuetify decidir: aberto no desktop, fechado no celular
const menuAberto = ref<boolean | null>(null)

function sair() {
  auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <v-app>
    <template v-if="auth.autenticado">
      <AppMenu v-model="menuAberto" />

      <v-app-bar color="primary" density="comfortable">
        <v-app-bar-nav-icon @click="menuAberto = !menuAberto" />
        <v-app-bar-title>Emitir Alvará</v-app-bar-title>
        <template #append>
          <span class="text-body-2 mr-2 d-none d-sm-inline">
            <v-icon icon="mdi-account-circle" class="mr-1" />{{ auth.usuario?.nome }}
          </span>
          <v-btn prepend-icon="mdi-logout" variant="text" @click="sair">Sair</v-btn>
        </template>
      </v-app-bar>
    </template>

    <v-main class="bg-grey-lighten-4">
      <v-container v-if="auth.autenticado" class="py-6" style="max-width: 1280px">
        <router-view />
      </v-container>
      <router-view v-else />
    </v-main>
  </v-app>
</template>
