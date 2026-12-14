<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { listarAlvaras } from '@/services/alvaras'
import { listarTipos } from '@/services/tipos'
import { mensagemErro } from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import type { Alvara } from '@/types/alvara'

const auth = useAuthStore()

const alvaras = ref<Alvara[]>([])
const totalTipos = ref(0)
const carregando = ref(true)
const erro = ref('')

const ativos = computed(() => alvaras.value.filter((a) => a.ativo).length)

onMounted(async () => {
  try {
    const [listaAlvaras, listaTipos] = await Promise.all([listarAlvaras(), listarTipos()])
    alvaras.value = listaAlvaras
    totalTipos.value = listaTipos.length
  } catch (e) {
    erro.value = mensagemErro(e, 'Não foi possível carregar o resumo.')
  } finally {
    carregando.value = false
  }
})

const resumo = computed(() => [
  { titulo: 'Alvarás cadastrados', valor: alvaras.value.length, cor: '' },
  { titulo: 'Ativos', valor: ativos.value, cor: 'text-success' },
  { titulo: 'Inativos', valor: alvaras.value.length - ativos.value, cor: 'text-medium-emphasis' },
  { titulo: 'Tipos de alvará', valor: totalTipos.value, cor: 'text-primary' },
])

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
  {
    titulo: 'Tipos de alvará',
    texto: 'Mantenha a lista de tipos (funcionamento, construção, eventos...) e a validade de cada um.',
    icone: 'mdi-shape-outline',
    rota: '/tipos',
  },
]
</script>

<template>
  <div class="mb-6">
    <h1 class="text-h5 mb-1">Olá, {{ auth.usuario?.nome }}</h1>
    <p class="text-body-1 text-medium-emphasis">
      Controle dos alvarás emitidos pela prefeitura: funcionamento, construção, reforma,
      vigilância sanitária, eventos e publicidade.
    </p>
  </div>

  <v-alert v-if="erro" type="error" variant="tonal" class="mb-4" :text="erro" />

  <v-row class="mb-2">
    <v-col v-for="item in resumo" :key="item.titulo" cols="6" md="3">
      <v-card class="pa-4">
        <div class="text-body-2 text-medium-emphasis">{{ item.titulo }}</div>
        <v-progress-circular v-if="carregando" indeterminate size="32" class="mt-2" />
        <div v-else class="text-h4 font-weight-bold" :class="item.cor">{{ item.valor }}</div>
      </v-card>
    </v-col>
  </v-row>

  <v-row>
    <v-col v-for="atalho in atalhos" :key="atalho.rota" cols="12" md="4">
      <v-card :to="atalho.rota" class="h-100" hover>
        <v-card-item :prepend-icon="atalho.icone" :title="atalho.titulo" />
        <v-card-text>{{ atalho.texto }}</v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>
