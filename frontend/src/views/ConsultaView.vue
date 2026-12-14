<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import AlvaraCard from '@/components/AlvaraCard.vue'
import FiltrosConsulta from '@/components/FiltrosConsulta.vue'
import { listarAlvaras } from '@/services/alvaras'
import { listarTipos } from '@/services/tipos'
import { buscarEstados } from '@/services/localidades'
import { mensagemErro } from '@/services/api'
import type { Alvara } from '@/types/alvara'
import type { TipoAlvara } from '@/types/tipo'
import { filtrosVazios, type Filtros } from '@/types/filtros'

const filtros = ref<Filtros>(filtrosVazios())
const resultados = ref<Alvara[]>([])
const tipos = ref<TipoAlvara[]>([])
const ufs = ref<string[]>([])
const carregando = ref(false)
const erro = ref('')

const temFiltro = computed(
  () => JSON.stringify(filtros.value) !== JSON.stringify(filtrosVazios()),
)

// Os filtros são enviados para a API, que faz a busca no banco
async function buscar() {
  carregando.value = true
  erro.value = ''
  try {
    resultados.value = await listarAlvaras(filtros.value)
  } catch (e) {
    erro.value = mensagemErro(e, 'Não foi possível buscar os alvarás.')
  } finally {
    carregando.value = false
  }
}

// Espera o usuário parar de digitar antes de chamar a API
let espera: ReturnType<typeof setTimeout> | undefined
watch(
  filtros,
  () => {
    clearTimeout(espera)
    espera = setTimeout(buscar, 400)
  },
  { deep: true },
)

onMounted(async () => {
  buscar()
  try {
    tipos.value = await listarTipos()
  } catch {
    tipos.value = []
  }
  // lista de UFs vem do IBGE; se falhar o filtro só fica vazio
  try {
    ufs.value = (await buscarEstados()).map((e) => e.sigla).sort()
  } catch {
    ufs.value = []
  }
})

const textoQuantidade = computed(() => {
  const total = resultados.value.length
  if (total === 1) return '1 alvará encontrado'
  return `${total} alvarás encontrados`
})

function limparFiltros() {
  filtros.value = filtrosVazios()
}
</script>

<template>
  <div class="mb-4">
    <h1 class="text-h5">Consultar alvarás</h1>
    <p class="text-body-2 text-medium-emphasis">
      Veja os alvarás cadastrados e use os filtros para encontrar o que precisa.
    </p>
  </div>

  <FiltrosConsulta v-model="filtros" :tipos="tipos" :ufs="ufs" @limpar="limparFiltros" />

  <v-progress-linear v-if="carregando" indeterminate color="primary" class="mb-3" />

  <v-alert v-if="erro" type="error" variant="tonal" class="mb-3" :text="erro">
    <template #append>
      <v-btn variant="text" @click="buscar">Tentar de novo</v-btn>
    </template>
  </v-alert>

  <div class="d-flex align-center mb-3">
    <v-icon icon="mdi-format-list-bulleted" size="small" class="mr-2" />
    <span class="text-subtitle-1 font-weight-medium">{{ textoQuantidade }}</span>
  </div>

  <v-row v-if="resultados.length">
    <v-col v-for="alvara in resultados" :key="alvara.id" cols="12" sm="6" lg="4">
      <AlvaraCard :alvara="alvara" />
    </v-col>
  </v-row>

  <v-alert
    v-else-if="!carregando && !erro && temFiltro"
    type="info"
    variant="tonal"
    icon="mdi-file-search-outline"
  >
    Nenhum alvará corresponde aos filtros escolhidos. Tente mudar algum filtro ou limpe todos.
    <template #append>
      <v-btn variant="text" @click="limparFiltros">Limpar filtros</v-btn>
    </template>
  </v-alert>

  <v-alert v-else-if="!carregando && !erro" type="info" variant="tonal" icon="mdi-file-document-outline">
    Ainda não há alvarás cadastrados.
    <template #append>
      <v-btn variant="text" to="/alvaras">Cadastrar alvará</v-btn>
    </template>
  </v-alert>
</template>
