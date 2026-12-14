<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { NovoTipo, TipoAlvara } from '@/types/tipo'

const props = defineProps<{
  modelValue: boolean
  tipo: TipoAlvara | null
  salvando?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [valor: boolean]
  salvar: [dados: NovoTipo]
}>()

const form = ref()
const nome = ref('')
const descricao = ref('')
const validadeMeses = ref<number | null>(null)

const regras = {
  nome: [
    (v: string) => !!v?.trim() || 'Informe o nome do tipo',
    (v: string) => (v?.trim().length ?? 0) >= 3 || 'O nome precisa ter pelo menos 3 letras',
    (v: string) => (v?.trim().length ?? 0) <= 60 || 'O nome pode ter no máximo 60 caracteres',
  ],
  descricao: [
    (v: string) => !!v?.trim() || 'Informe uma descrição',
    (v: string) => (v?.trim().length ?? 0) <= 255 || 'A descrição pode ter no máximo 255 caracteres',
  ],
  validade: [
    (v: number | string | null) => (v !== null && v !== '') || 'Informe a validade',
    (v: number | string | null) => Number.isInteger(Number(v)) || 'Digite um número inteiro',
    (v: number | string | null) =>
      (Number(v) >= 1 && Number(v) <= 120) || 'A validade deve ser de 1 a 120 meses',
  ],
}

// preenche o formulário quando abre o diálogo
watch(
  () => props.modelValue,
  (aberto) => {
    if (!aberto) return
    nome.value = props.tipo?.nome ?? ''
    descricao.value = props.tipo?.descricao ?? ''
    validadeMeses.value = props.tipo?.validadeMeses ?? null
    form.value?.resetValidation()
  },
)

const titulo = computed(() => (props.tipo ? 'Editar tipo de alvará' : 'Novo tipo de alvará'))

async function salvar() {
  const { valid } = await form.value.validate()
  if (!valid) return
  emit('salvar', {
    nome: nome.value.trim(),
    descricao: descricao.value.trim(),
    validadeMeses: Number(validadeMeses.value),
  })
}
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    max-width="520"
    persistent
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title class="pa-4">{{ titulo }}</v-card-title>
      <v-divider />
      <v-card-text>
        <v-form ref="form" @submit.prevent="salvar">
          <v-text-field v-model="nome" :rules="regras.nome" label="Nome" class="mb-2" />
          <v-textarea
            v-model="descricao"
            :rules="regras.descricao"
            label="Descrição"
            rows="2"
            auto-grow
            counter="255"
            class="mb-2"
          />
          <v-text-field
            v-model.number="validadeMeses"
            :rules="regras.validade"
            type="number"
            min="1"
            max="120"
            suffix="meses"
            label="Validade do alvará"
          />
          <!-- botão escondido para o Enter enviar o formulário -->
          <button type="submit" hidden />
        </v-form>
      </v-card-text>
      <v-divider />
      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn variant="text" @click="emit('update:modelValue', false)">Cancelar</v-btn>
        <v-btn color="primary" variant="flat" prepend-icon="mdi-content-save" :loading="salvando" @click="salvar">
          Salvar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
