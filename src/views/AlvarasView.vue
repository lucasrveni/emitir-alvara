<script setup lang="ts">
import { ref } from 'vue'
import AlvaraForm from '@/components/AlvaraForm.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import { alvaras, adicionarAlvara, atualizarAlvara, excluirAlvara } from '@/services/storage'
import type { Alvara, NovoAlvara } from '@/types/alvara'
import { formatarData, formatarMoeda } from '@/utils/formatadores'

const cabecalhos = [
  { title: 'Requerente', key: 'requerente' },
  { title: 'CPF/CNPJ', key: 'documento', sortable: false },
  { title: 'Tipo', key: 'tipo' },
  { title: 'Município', key: 'municipio' },
  { title: 'Emissão', key: 'dataEmissao' },
  { title: 'Taxa', key: 'valorTaxa', align: 'end' as const },
  { title: 'Situação', key: 'ativo' },
  { title: 'Ações', key: 'acoes', sortable: false, align: 'center' as const },
]

const formularioAberto = ref(false)
const emEdicao = ref<Alvara | null>(null)

const confirmacaoAberta = ref(false)
const paraExcluir = ref<Alvara | null>(null)

const aviso = ref({ aberto: false, texto: '', cor: 'success' })

function avisar(texto: string, cor = 'success') {
  aviso.value = { aberto: true, texto, cor }
}

function novoAlvara() {
  emEdicao.value = null
  formularioAberto.value = true
}

function editar(alvara: Alvara) {
  emEdicao.value = alvara
  formularioAberto.value = true
}

function salvar(dados: NovoAlvara) {
  try {
    if (emEdicao.value) {
      atualizarAlvara({ ...dados, id: emEdicao.value.id })
      avisar('Alvará atualizado com sucesso.')
    } else {
      adicionarAlvara(dados)
      avisar('Alvará cadastrado com sucesso.')
    }
    formularioAberto.value = false
  } catch {
    avisar('Não foi possível salvar o alvará. Tente novamente.', 'error')
  }
}

function pedirExclusao(alvara: Alvara) {
  paraExcluir.value = alvara
  confirmacaoAberta.value = true
}

function confirmarExclusao() {
  if (!paraExcluir.value) return
  try {
    excluirAlvara(paraExcluir.value.id)
    avisar('Alvará excluído.')
  } catch {
    avisar('Não foi possível excluir o alvará.', 'error')
  } finally {
    confirmacaoAberta.value = false
    paraExcluir.value = null
  }
}
</script>

<template>
  <div class="d-flex flex-wrap align-center ga-3 mb-4">
    <div>
      <h1 class="text-h5">Gerenciar alvarás</h1>
      <p class="text-body-2 text-medium-emphasis">Cadastre, edite ou exclua os alvarás emitidos.</p>
    </div>
    <v-spacer />
    <v-btn color="primary" prepend-icon="mdi-plus" @click="novoAlvara">Novo alvará</v-btn>
  </div>

  <v-card>
    <v-data-table
      :headers="cabecalhos"
      :items="alvaras"
      item-value="id"
      :items-per-page="10"
      :sort-by="[{ key: 'dataEmissao', order: 'desc' }]"
      mobile-breakpoint="sm"
      no-data-text="Nenhum alvará cadastrado ainda. Clique em “Novo alvará” para começar."
    >
      <template #item.municipio="{ item }">{{ item.municipio }}/{{ item.uf }}</template>
      <template #item.dataEmissao="{ item }">{{ formatarData(item.dataEmissao) }}</template>
      <template #item.valorTaxa="{ item }">{{ formatarMoeda(item.valorTaxa) }}</template>
      <template #item.ativo="{ item }">
        <v-chip :color="item.ativo ? 'success' : 'grey'" size="small" variant="tonal">
          {{ item.ativo ? 'Ativo' : 'Inativo' }}
        </v-chip>
      </template>
      <template #item.acoes="{ item }">
        <div class="d-flex justify-center">
          <v-btn
            icon="mdi-pencil-outline"
            variant="text"
            size="small"
            color="primary"
            title="Editar"
            @click="editar(item)"
          />
          <v-btn
            icon="mdi-delete-outline"
            variant="text"
            size="small"
            color="error"
            title="Excluir"
            @click="pedirExclusao(item)"
          />
        </div>
      </template>
    </v-data-table>
  </v-card>

  <AlvaraForm
    v-model="formularioAberto"
    :alvara="emEdicao"
    @salvar="salvar"
    @invalido="avisar('Confira os campos destacados antes de salvar.', 'error')"
  />

  <ConfirmDialog
    v-model="confirmacaoAberta"
    titulo="Excluir alvará"
    :mensagem="`Tem certeza que deseja excluir o alvará de ${paraExcluir?.requerente}? Essa ação não pode ser desfeita.`"
    @confirmar="confirmarExclusao"
  />

  <v-snackbar v-model="aviso.aberto" :color="aviso.cor" timeout="3500" location="bottom right">
    {{ aviso.texto }}
    <template #actions>
      <v-btn variant="text" @click="aviso.aberto = false">Fechar</v-btn>
    </template>
  </v-snackbar>
</template>
