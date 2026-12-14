<script setup lang="ts">
defineProps<{ modelValue: boolean | null }>()
const emit = defineEmits<{ 'update:modelValue': [valor: boolean] }>()

const itens = [
  { titulo: 'Início', icone: 'mdi-home-outline', rota: '/' },
  { titulo: 'Gerenciar alvarás', icone: 'mdi-file-document-edit-outline', rota: '/alvaras' },
  { titulo: 'Consultar alvarás', icone: 'mdi-magnify', rota: '/consulta' },
  { titulo: 'Tipos de alvará', icone: 'mdi-shape-outline', rota: '/tipos' },
]
</script>

<template>
  <v-navigation-drawer
    :model-value="modelValue"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-list-item
      class="py-4"
      prepend-icon="mdi-file-certificate-outline"
      title="Emitir Alvará"
      subtitle="Prefeitura Municipal"
    />
    <v-divider />
    <v-list nav density="comfortable">
      <v-list-item
        v-for="item in itens"
        :key="item.rota"
        :to="item.rota"
        :prepend-icon="item.icone"
        :title="item.titulo"
        color="primary"
        exact
      />
    </v-list>
  </v-navigation-drawer>
</template>
