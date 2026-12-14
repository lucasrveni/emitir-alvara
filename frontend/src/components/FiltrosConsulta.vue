<script setup lang="ts">
import type { Filtros } from '@/types/filtros'
import type { TipoAlvara } from '@/types/tipo'

const props = defineProps<{
  modelValue: Filtros
  tipos: TipoAlvara[]
  ufs: string[]
}>()

const emit = defineEmits<{
  'update:modelValue': [filtros: Filtros]
  limpar: []
}>()

const situacoes = [
  { title: 'Todos', value: 'todos' },
  { title: 'Somente ativos', value: 'ativos' },
  { title: 'Somente inativos', value: 'inativos' },
]

function alterar<K extends keyof Filtros>(campo: K, valor: Filtros[K]) {
  emit('update:modelValue', { ...props.modelValue, [campo]: valor })
}

// Campo numérico vazio vira null, para não filtrar por zero sem querer
function numero(valor: string | number) {
  return valor === '' || valor === null ? null : Number(valor)
}
</script>

<template>
  <v-card class="mb-4">
    <v-card-text>
      <v-row dense>
        <v-col cols="12">
          <v-text-field
            :model-value="modelValue.requerente"
            label="Buscar por requerente ou CPF/CNPJ"
            prepend-inner-icon="mdi-magnify"
            clearable
            @update:model-value="alterar('requerente', $event ?? '')"
          />
        </v-col>

        <v-col cols="12" sm="6" md="3">
          <v-select
            :model-value="modelValue.tipoId"
            :items="tipos"
            item-title="nome"
            item-value="id"
            label="Tipo de alvará"
            clearable
            @update:model-value="alterar('tipoId', $event)"
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-select
            :model-value="modelValue.uf"
            :items="ufs"
            label="Estado (UF)"
            no-data-text="Nenhum estado carregado"
            clearable
            @update:model-value="alterar('uf', $event)"
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-select
            :model-value="modelValue.situacao"
            :items="situacoes"
            label="Situação"
            @update:model-value="alterar('situacao', $event)"
          />
        </v-col>
        <v-col cols="12" sm="6" md="3" class="d-flex align-start">
          <v-btn
            block
            size="large"
            variant="tonal"
            prepend-icon="mdi-filter-remove-outline"
            @click="emit('limpar')"
          >
            Limpar filtros
          </v-btn>
        </v-col>

        <v-col cols="6" md="3">
          <v-text-field
            :model-value="modelValue.valorMin"
            type="number"
            min="0"
            prefix="R$"
            label="Taxa de"
            @update:model-value="alterar('valorMin', numero($event))"
          />
        </v-col>
        <v-col cols="6" md="3">
          <v-text-field
            :model-value="modelValue.valorMax"
            type="number"
            min="0"
            prefix="R$"
            label="Taxa até"
            @update:model-value="alterar('valorMax', numero($event))"
          />
        </v-col>
        <v-col cols="6" md="3">
          <v-text-field
            :model-value="modelValue.dataInicio"
            type="date"
            label="Emitido de"
            @update:model-value="alterar('dataInicio', $event)"
          />
        </v-col>
        <v-col cols="6" md="3">
          <v-text-field
            :model-value="modelValue.dataFim"
            type="date"
            label="Emitido até"
            @update:model-value="alterar('dataFim', $event)"
          />
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>
