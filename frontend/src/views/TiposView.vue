<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import TipoForm from '@/components/TipoForm.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import { atualizarTipo, criarTipo, excluirTipo, listarTipos } from '@/services/tipos'
import { mensagemErro } from '@/services/api'
import type { NovoTipo, TipoAlvara } from '@/types/tipo'

const cabecalhos = [
  { title: 'Nome', key: 'nome' },
  { title: 'Descrição', key: 'descricao', sortable: false },
  { title: 'Validade', key: 'validadeMeses', align: 'end' as const },
  { title: 'Ações', key: 'acoes', sortable: false, align: 'center' as const },
]

const tipos = ref<TipoAlvara[]>([])
const busca = ref('')
const carregando = ref(false)
const salvando = ref(false)

const formularioAberto = ref(false)
const emEdicao = ref<TipoAlvara | null>(null)
const confirmacaoAberta = ref(false)
const paraExcluir = ref<TipoAlvara | null>(null)

const aviso = ref({ aberto: false, texto: '', cor: 'success' })

function avisar(texto: string, cor = 'success') {
  aviso.value = { aberto: true, texto, cor }
}

async function carregar() {
  carregando.value = true
  try {
    tipos.value = await listarTipos(busca.value ?? '')
  } catch (e) {
    avisar(mensagemErro(e, 'Não foi possível carregar os tipos.'), 'error')
  } finally {
    carregando.value = false
  }
}

let espera: ReturnType<typeof setTimeout> | undefined
watch(busca, () => {
  clearTimeout(espera)
  espera = setTimeout(carregar, 400)
})

onMounted(carregar)

function novoTipo() {
  emEdicao.value = null
  formularioAberto.value = true
}

function editar(tipo: TipoAlvara) {
  emEdicao.value = tipo
  formularioAberto.value = true
}

async function salvar(dados: NovoTipo) {
  salvando.value = true
  try {
    if (emEdicao.value) {
      await atualizarTipo(emEdicao.value.id, dados)
      avisar('Tipo atualizado com sucesso.')
    } else {
      await criarTipo(dados)
      avisar('Tipo cadastrado com sucesso.')
    }
    formularioAberto.value = false
    await carregar()
  } catch (e) {
    avisar(mensagemErro(e, 'Não foi possível salvar o tipo.'), 'error')
  } finally {
    salvando.value = false
  }
}

function pedirExclusao(tipo: TipoAlvara) {
  paraExcluir.value = tipo
  confirmacaoAberta.value = true
}

async function confirmarExclusao() {
  if (!paraExcluir.value) return
  try {
    await excluirTipo(paraExcluir.value.id)
    avisar('Tipo excluído.')
    await carregar()
  } catch (e) {
    // a API não deixa excluir tipo que ainda tem alvará
    avisar(mensagemErro(e, 'Não foi possível excluir o tipo.'), 'error')
  } finally {
    confirmacaoAberta.value = false
    paraExcluir.value = null
  }
}
</script>

<template>
  <div class="d-flex flex-wrap align-center ga-3 mb-4">
    <div>
      <h1 class="text-h5">Tipos de alvará</h1>
      <p class="text-body-2 text-medium-emphasis">
        Cadastre os tipos que podem ser escolhidos ao emitir um alvará.
      </p>
    </div>
    <v-spacer />
    <v-btn color="primary" prepend-icon="mdi-plus" @click="novoTipo">Novo tipo</v-btn>
  </div>

  <v-card>
    <v-card-text class="pb-0">
      <v-text-field
        v-model="busca"
        label="Buscar pelo nome"
        prepend-inner-icon="mdi-magnify"
        clearable
        hide-details
        style="max-width: 400px"
      />
    </v-card-text>
    <v-data-table
      :headers="cabecalhos"
      :items="tipos"
      :loading="carregando"
      loading-text="Carregando tipos..."
      item-value="id"
      mobile-breakpoint="sm"
      no-data-text="Nenhum tipo encontrado."
    >
      <template #item.validadeMeses="{ item }">
        {{ item.validadeMeses }} {{ item.validadeMeses === 1 ? 'mês' : 'meses' }}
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

  <TipoForm v-model="formularioAberto" :tipo="emEdicao" :salvando="salvando" @salvar="salvar" />

  <ConfirmDialog
    v-model="confirmacaoAberta"
    titulo="Excluir tipo"
    :mensagem="`Tem certeza que deseja excluir o tipo ${paraExcluir?.nome}?`"
    @confirmar="confirmarExclusao"
  />

  <v-snackbar v-model="aviso.aberto" :color="aviso.cor" timeout="3500" location="bottom right">
    {{ aviso.texto }}
    <template #actions>
      <v-btn variant="text" @click="aviso.aberto = false">Fechar</v-btn>
    </template>
  </v-snackbar>
</template>
