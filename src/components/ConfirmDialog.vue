<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue: boolean
    titulo: string
    mensagem: string
    textoConfirmar?: string
  }>(),
  { textoConfirmar: 'Excluir' },
)

const emit = defineEmits<{
  'update:modelValue': [valor: boolean]
  confirmar: []
}>()
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    max-width="440"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title class="d-flex align-center ga-2 pt-4">
        <v-icon color="error" icon="mdi-alert-circle-outline" />
        {{ titulo }}
      </v-card-title>
      <v-card-text>{{ mensagem }}</v-card-text>
      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn variant="text" @click="emit('update:modelValue', false)">Cancelar</v-btn>
        <v-btn color="error" variant="flat" @click="emit('confirmar')">{{ textoConfirmar }}</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
