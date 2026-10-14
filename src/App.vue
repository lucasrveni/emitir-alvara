<script setup lang="ts">
import { ref } from 'vue'
import AppMenu from '@/components/AppMenu.vue'

// null deixa o Vuetify decidir: aberto no desktop, fechado no celular
const menuAberto = ref<boolean | null>(null)
</script>

<template>
  <v-app>
    <AppMenu v-model="menuAberto" />

    <v-app-bar color="primary" density="comfortable">
      <v-app-bar-nav-icon @click="menuAberto = !menuAberto" />
      <v-app-bar-title>Emitir Alvará</v-app-bar-title>
    </v-app-bar>

    <v-main class="bg-grey-lighten-4">
      <v-container class="py-6" style="max-width: 1280px">
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>
