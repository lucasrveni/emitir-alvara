<script setup lang="ts">
import { computed } from 'vue'
import { alvaras } from '@/services/storage'

const ativos = computed(() => alvaras.value.filter((a) => a.ativo).length)

const atalhos = [
  {
    titulo: 'Gerenciar alvarás',
    texto: 'Cadastre novos alvarás, corrija dados ou exclua registros.',
    icone: 'mdi-file-document-edit-outline',
    rota: '/alvaras',
  },
  {
    titulo: 'Consultar alvarás',
    texto: 'Pesquise e filtre por tipo, estado, situação, valor da taxa e data de emissão.',
    icone: 'mdi-magnify',
    rota: '/consulta',
  },
]
</script>

<template>
  <div class="mb-6">
    <h1 class="text-h5 mb-1">Emissão de alvarás</h1>
    <p class="text-body-1 text-medium-emphasis">
      Controle dos alvarás emitidos pela prefeitura: funcionamento, construção, reforma,
      vigilância sanitária, eventos e publicidade.
    </p>
  </div>

  <v-row class="mb-2">
    <v-col cols="12" sm="4">
      <v-card class="pa-4">
        <div class="text-body-2 text-medium-emphasis">Alvarás cadastrados</div>
        <div class="text-h4 font-weight-bold">{{ alvaras.length }}</div>
      </v-card>
    </v-col>
    <v-col cols="6" sm="4">
      <v-card class="pa-4">
        <div class="text-body-2 text-medium-emphasis">Ativos</div>
        <div class="text-h4 font-weight-bold text-success">{{ ativos }}</div>
      </v-card>
    </v-col>
    <v-col cols="6" sm="4">
      <v-card class="pa-4">
        <div class="text-body-2 text-medium-emphasis">Inativos</div>
        <div class="text-h4 font-weight-bold text-medium-emphasis">{{ alvaras.length - ativos }}</div>
      </v-card>
    </v-col>
  </v-row>

  <v-row>
    <v-col v-for="atalho in atalhos" :key="atalho.rota" cols="12" md="6">
      <v-card :to="atalho.rota" class="h-100" hover>
        <v-card-item :prepend-icon="atalho.icone" :title="atalho.titulo" />
        <v-card-text>{{ atalho.texto }}</v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>
