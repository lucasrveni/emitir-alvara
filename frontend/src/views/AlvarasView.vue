<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import AlvaraForm from '@/components/AlvaraForm.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import { atualizarAlvara, criarAlvara, excluirAlvara, listarAlvaras } from '@/services/alvaras'
import { listarTipos } from '@/services/tipos'
import { mensagemErro } from '@/services/api'
import type { Alvara, NovoAlvara } from '@/types/alvara'
import type { TipoAlvara } from '@/types/tipo'
import { filtrosVazios } from '@/types/filtros'
import { formatarData, formatarMoeda } from '@/utils/formatadores'

const cabecalhos = [
  { title: 'Requerente', key: 'requerente' },
  { title: 'CPF/CNPJ', key: 'documento', sortable: false },
  { title: 'Tipo', key: 'tipoNome' },
  { title: 'Município', key: 'municipio' },
  { title: 'Emissão', key: 'dataEmissao' },
  { title: 'Taxa', key: 'valorTaxa', align: 'end' as const },
  { title: 'Situação', key: 'ativo' },
  { title: 'Ações', key: 'acoes', sortable: false, align: 'center' as const },
]

const situacoes = [
  { title: 'Todos', value: 'todos' },
  { title: 'Somente ativos', value: 'ativos' },
  { title: 'Somente inativos', value: 'inativos' },
]

const alvaras = ref<Alvara[]>([])
const tipos = ref<TipoAlvara[]>([])
const carregando = ref(false)
const salvando = ref(false)
const filtros = ref(filtrosVazios())

const formularioAberto = ref(false)
const emEdicao = ref<Alvara | null>(null)

const confirmacaoAberta = ref(false)
const paraExcluir = ref<Alvara | null>(null)

const aviso = ref({ aberto: false, texto: '', cor: 'success' })

function avisar(texto: string, cor = 'success') {
  aviso.value = { aberto: true, texto, cor }
}

async function carregar() {
  carregando.value = true
  try {
    alvaras.value = await listarAlvaras(filtros.value)
  } catch (e) {
    avisar(mensagemErro(e, 'Não foi possível carregar os alvarás.'), 'error')
  } finally {
    carregando.value = false
  }
}

async function carregarTipos() {
  try {
    tipos.value = await listarTipos()
  } catch (e) {
    avisar(mensagemErro(e, 'Não foi possível carregar os tipos de alvará.'), 'error')
  }
}

// busca de novo na API quando algum filtro muda
let espera: ReturnType<typeof setTimeout> | undefined
watch(
  filtros,
  () => {
    clearTimeout(espera)
    espera = setTimeout(carregar, 400)
  },
  { deep: true },
)

onMounted(() => {
  carregar()
  carregarTipos()
})

function novoAlvara() {
  emEdicao.value = null
  formularioAberto.value = true
}

function editar(alvara: Alvara) {
  emEdicao.value = alvara
  formularioAberto.value = true
}

async function salvar(dados: NovoAlvara) {
  salvando.value = true
  try {
    if (emEdicao.value) {
      await atualizarAlvara(emEdicao.value.id, dados)
      avisar('Alvará atualizado com sucesso.')
    } else {
      await criarAlvara(dados)
      avisar('Alvará cadastrado com sucesso.')
    }
    formularioAberto.value = false
    await carregar()
  } catch (e) {
    avisar(mensagemErro(e, 'Não foi possível salvar o alvará. Tente novamente.'), 'error')
  } finally {
    salvando.value = false
  }
}

function pedirExclusao(alvara: Alvara) {
  paraExcluir.value = alvara
  confirmacaoAberta.value = true
}

async function confirmarExclusao() {
  if (!paraExcluir.value) return
  try {
    await excluirAlvara(paraExcluir.value.id)
    avisar('Alvará excluído.')
    await carregar()
  } catch (e) {
    avisar(mensagemErro(e, 'Não foi possível excluir o alvará.'), 'error')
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

  <v-card class="mb-4">
    <v-card-text>
      <v-row dense>
        <v-col cols="12" md="6">
          <v-text-field
            v-model="filtros.requerente"
            label="Buscar por requerente ou CPF/CNPJ"
            prepend-inner-icon="mdi-magnify"
            clearable
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-select
            v-model="filtros.tipoId"
            :items="tipos"
            item-title="nome"
            item-value="id"
            label="Tipo de alvará"
            clearable
            hide-details
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-select v-model="filtros.situacao" :items="situacoes" label="Situação" hide-details />
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>

  <v-card>
    <v-data-table
      :headers="cabecalhos"
      :items="alvaras"
      :loading="carregando"
      loading-text="Carregando alvarás..."
      item-value="id"
      :items-per-page="10"
      mobile-breakpoint="sm"
      no-data-text="Nenhum alvará encontrado."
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
    :tipos="tipos"
    :salvando="salvando"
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
