<script setup lang="ts">
import { computed, ref } from 'vue'
import AlvaraCard from '@/components/AlvaraCard.vue'
import FiltrosConsulta from '@/components/FiltrosConsulta.vue'
import { alvaras } from '@/services/storage'
import { TIPOS_ALVARA } from '@/types/alvara'
import { filtrosVazios, type Filtros } from '@/types/filtros'
import { normalizarTexto } from '@/utils/formatadores'

const filtros = ref<Filtros>(filtrosVazios())

// Só aparecem no filtro os estados que têm algum alvará cadastrado
const ufsCadastradas = computed(() => [...new Set(alvaras.value.map((a) => a.uf))].sort())

const resultados = computed(() => {
  const f = filtros.value
  const termo = normalizarTexto(f.busca.trim())

  return alvaras.value
    .filter((a) => {
      if (termo) {
        const texto = normalizarTexto(
          [a.requerente, a.documento, a.tipo, a.logradouro, a.bairro, a.cep, a.municipio, a.uf].join(' '),
        )
        if (!texto.includes(termo)) return false
      }
      if (f.tipo && a.tipo !== f.tipo) return false
      if (f.uf && a.uf !== f.uf) return false
      if (f.situacao === 'ativos' && !a.ativo) return false
      if (f.situacao === 'inativos' && a.ativo) return false
      if (f.valorMin !== null && a.valorTaxa < f.valorMin) return false
      if (f.valorMax !== null && a.valorTaxa > f.valorMax) return false
      // As datas estão em AAAA-MM-DD, então dá para comparar como texto
      if (f.dataInicio && a.dataEmissao < f.dataInicio) return false
      if (f.dataFim && a.dataEmissao > f.dataFim) return false
      return true
    })
    .sort((a, b) => b.dataEmissao.localeCompare(a.dataEmissao))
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
      Veja todos os alvarás cadastrados e use os filtros para encontrar o que precisa.
    </p>
  </div>

  <FiltrosConsulta
    v-model="filtros"
    :tipos="TIPOS_ALVARA"
    :ufs="ufsCadastradas"
    @limpar="limparFiltros"
  />

  <div class="d-flex align-center mb-3">
    <v-icon icon="mdi-format-list-bulleted" size="small" class="mr-2" />
    <span class="text-subtitle-1 font-weight-medium">{{ textoQuantidade }}</span>
    <span v-if="alvaras.length" class="text-body-2 text-medium-emphasis ml-1">
      de {{ alvaras.length }} no total
    </span>
  </div>

  <v-row v-if="resultados.length">
    <v-col v-for="alvara in resultados" :key="alvara.id" cols="12" sm="6" lg="4">
      <AlvaraCard :alvara="alvara" />
    </v-col>
  </v-row>

  <v-alert v-else-if="alvaras.length" type="info" variant="tonal" icon="mdi-file-search-outline">
    Nenhum alvará corresponde aos filtros escolhidos. Tente mudar algum filtro ou limpe todos.
    <template #append>
      <v-btn variant="text" @click="limparFiltros">Limpar filtros</v-btn>
    </template>
  </v-alert>

  <v-alert v-else type="info" variant="tonal" icon="mdi-file-document-outline">
    Ainda não há alvarás cadastrados.
    <template #append>
      <v-btn variant="text" to="/alvaras">Cadastrar alvará</v-btn>
    </template>
  </v-alert>
</template>
