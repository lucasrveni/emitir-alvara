<script setup lang="ts">
import type { Alvara } from '@/types/alvara'
import { formatarData, formatarMoeda } from '@/utils/formatadores'

defineProps<{ alvara: Alvara }>()
</script>

<template>
  <v-card class="h-100" variant="elevated">
    <v-card-item>
      <v-card-title class="text-wrap">{{ alvara.requerente }}</v-card-title>
      <v-card-subtitle>CPF/CNPJ: {{ alvara.documento }}</v-card-subtitle>
      <template #append>
        <v-chip :color="alvara.ativo ? 'success' : 'grey'" size="small" variant="tonal">
          {{ alvara.ativo ? 'Ativo' : 'Inativo' }}
        </v-chip>
      </template>
    </v-card-item>

    <v-card-text>
      <v-chip color="primary" size="small" variant="outlined" class="mb-3">
        Alvará de {{ alvara.tipo }}
      </v-chip>

      <div class="dados">
        <span class="text-medium-emphasis">Nº</span>
        <span>{{ String(alvara.id).padStart(4, '0') }}</span>

        <span class="text-medium-emphasis">Emissão</span>
        <span>{{ formatarData(alvara.dataEmissao) }}</span>

        <span class="text-medium-emphasis">Taxa</span>
        <span>{{ formatarMoeda(alvara.valorTaxa) }}</span>

        <span class="text-medium-emphasis">Endereço</span>
        <span>{{ alvara.logradouro }}, {{ alvara.bairro }}</span>

        <span class="text-medium-emphasis">CEP</span>
        <span>{{ alvara.cep }}</span>

        <span class="text-medium-emphasis">Município</span>
        <span>{{ alvara.municipio }}/{{ alvara.uf }}</span>
      </div>
    </v-card-text>
  </v-card>
</template>

<style scoped>
.dados {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 4px 12px;
}
</style>
