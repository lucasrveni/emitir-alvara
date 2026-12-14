<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useForm } from 'vee-validate'
import { useDisplay } from 'vuetify'
import type { Alvara, NovoAlvara } from '@/types/alvara'
import type { TipoAlvara } from '@/types/tipo'
import { buscarCep, buscarEstados, buscarMunicipios, type Estado } from '@/services/localidades'
import { hojeIso } from '@/utils/formatadores'

const props = defineProps<{
  modelValue: boolean
  alvara: Alvara | null
  tipos: TipoAlvara[]
  salvando?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [valor: boolean]
  salvar: [dados: NovoAlvara]
  invalido: []
}>()

const { mobile } = useDisplay()

interface CamposFormulario {
  requerente: string
  documento: string
  tipoId: number | null
  valorTaxa: number | null
  dataEmissao: string
  ativo: boolean
  cep: string
  logradouro: string
  bairro: string
  uf: string | null
  municipio: string | null
}

function valoresIniciais(): CamposFormulario {
  return {
    requerente: '',
    documento: '',
    tipoId: null,
    valorTaxa: null,
    dataEmissao: hojeIso(),
    ativo: true,
    cep: '',
    logradouro: '',
    bairro: '',
    uf: null,
    municipio: null,
  }
}

const texto = (valor: unknown) => String(valor ?? '').trim()
const obrigatorio = (mensagem: string) => (valor: unknown) => (texto(valor) ? true : mensagem)

const { defineField, handleSubmit, resetForm, setFieldValue } = useForm<CamposFormulario>({
  initialValues: valoresIniciais(),
  validationSchema: {
    requerente(valor: unknown) {
      const nome = texto(valor)
      if (!nome) return 'Informe o nome do requerente'
      if (nome.length < 3) return 'O nome precisa ter pelo menos 3 letras'
      if (nome.length > 100) return 'O nome pode ter no máximo 100 caracteres'
      return true
    },
    documento(valor: unknown) {
      const doc = texto(valor)
      if (!doc) return 'Informe o CPF ou CNPJ'
      if (/[^\d.\-/]/.test(doc)) return 'Use apenas números, ponto, traço e barra'
      const numeros = doc.replace(/\D/g, '').length
      if (numeros !== 11 && numeros !== 14) return 'Digite um CPF (11 números) ou CNPJ (14 números)'
      return true
    },
    tipoId: obrigatorio('Escolha o tipo de alvará'),
    valorTaxa(valor: unknown) {
      if (!texto(valor)) return 'Informe o valor da taxa'
      const numero = Number(valor)
      if (Number.isNaN(numero)) return 'Digite um valor numérico'
      if (numero < 0) return 'A taxa não pode ser negativa'
      if (numero > 100000) return 'A taxa não pode passar de R$ 100.000,00'
      return true
    },
    dataEmissao(valor: unknown) {
      const data = texto(valor)
      if (!data) return 'Informe a data de emissão'
      if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return 'Data inválida'
      if (data < '2000-01-01') return 'A data deve ser a partir de 01/01/2000'
      if (data > hojeIso()) return 'A data de emissão não pode ser no futuro'
      return true
    },
    cep(valor: unknown) {
      const cep = texto(valor)
      if (!cep) return 'Informe o CEP'
      if (!/^\d{5}-?\d{3}$/.test(cep)) return 'O CEP deve ter 8 números (ex.: 78550-000)'
      return true
    },
    logradouro: obrigatorio('Informe a rua ou avenida'),
    bairro: obrigatorio('Informe o bairro'),
    uf: obrigatorio('Escolha o estado'),
    municipio: obrigatorio('Escolha o município'),
  },
})

// Repassa os erros do vee-validate para os campos do Vuetify
const vuetify = {
  props: (estado: { errors: string[] }) => ({ 'error-messages': estado.errors }),
}

const [requerente, requerenteProps] = defineField('requerente', vuetify)
const [documento, documentoProps] = defineField('documento', vuetify)
const [tipoId, tipoIdProps] = defineField('tipoId', vuetify)
const [valorTaxa, valorTaxaProps] = defineField('valorTaxa', vuetify)
const [dataEmissao, dataEmissaoProps] = defineField('dataEmissao', vuetify)
const [ativo] = defineField('ativo')
const [logradouro, logradouroProps] = defineField('logradouro', vuetify)
const [bairro, bairroProps] = defineField('bairro', vuetify)
const [uf, ufProps] = defineField('uf', vuetify)
const [municipio, municipioProps] = defineField('municipio', vuetify)

// O erro da consulta ao ViaCEP aparece no próprio campo de CEP
const erroCep = ref('')
const [cep, cepProps] = defineField('cep', {
  props: (estado) => ({ 'error-messages': erroCep.value ? [erroCep.value] : estado.errors }),
})

// ---- IBGE: estados e municípios ----
const estados = ref<Estado[]>([])
const municipios = ref<string[]>([])
const carregandoEstados = ref(false)
const carregandoMunicipios = ref(false)
const erroIbge = ref('')

async function carregarEstados() {
  carregandoEstados.value = true
  erroIbge.value = ''
  try {
    estados.value = await buscarEstados()
  } catch {
    erroIbge.value = 'Não foi possível carregar os estados do IBGE. Verifique sua conexão.'
  } finally {
    carregandoEstados.value = false
  }
}

async function carregarMunicipios(sigla: string) {
  municipios.value = []
  carregandoMunicipios.value = true
  erroIbge.value = ''
  try {
    municipios.value = await buscarMunicipios(sigla)
  } catch {
    erroIbge.value = `Não foi possível carregar os municípios de ${sigla}. Tente de novo em instantes.`
  } finally {
    carregandoMunicipios.value = false
  }
}

function aoTrocarUf(sigla: string | null) {
  setFieldValue('municipio', null)
  if (sigla) carregarMunicipios(sigla)
  else municipios.value = []
}

// ---- ViaCEP ----
const buscandoCep = ref(false)

async function consultarCep(valor: string) {
  erroCep.value = ''
  const digitos = (valor ?? '').replace(/\D/g, '')
  if (digitos.length !== 8) {
    erroCep.value = 'Digite os 8 números do CEP para buscar'
    return
  }

  buscandoCep.value = true
  try {
    const endereco = await buscarCep(digitos)
    if (!endereco) {
      erroCep.value = 'CEP não encontrado. Confira os números ou preencha o endereço à mão.'
      return
    }
    setFieldValue('cep', `${digitos.slice(0, 5)}-${digitos.slice(5)}`)
    if (endereco.logradouro) setFieldValue('logradouro', endereco.logradouro)
    if (endereco.bairro) setFieldValue('bairro', endereco.bairro)
    setFieldValue('uf', endereco.uf)
    await carregarMunicipios(endereco.uf)
    setFieldValue('municipio', endereco.localidade)
  } catch {
    erroCep.value = 'Não foi possível consultar o CEP agora. Verifique sua conexão e tente de novo.'
  } finally {
    buscandoCep.value = false
  }
}

// Busca sozinho quando o usuário termina de digitar os 8 números
function aoDigitarCep(valor: string) {
  erroCep.value = ''
  if (valor.replace(/\D/g, '').length === 8) consultarCep(valor)
}

onMounted(carregarEstados)

// Sempre que o diálogo abre, preenche com o alvará em edição ou limpa para um novo
watch(
  () => props.modelValue,
  (aberto) => {
    if (!aberto) return
    erroCep.value = ''
    if (props.alvara) {
      const { id, tipoNome, ...dados } = props.alvara
      resetForm({ values: dados })
      carregarMunicipios(dados.uf)
    } else {
      resetForm({ values: valoresIniciais() })
      municipios.value = []
    }
    if (!estados.value.length) carregarEstados()
  },
)

const titulo = computed(() => (props.alvara ? 'Editar alvará' : 'Novo alvará'))

const salvar = handleSubmit(
  (valores) => {
    emit('salvar', {
      requerente: valores.requerente.trim(),
      documento: valores.documento.trim(),
      tipoId: Number(valores.tipoId),
      valorTaxa: Number(valores.valorTaxa),
      dataEmissao: valores.dataEmissao,
      ativo: valores.ativo,
      cep: valores.cep.trim(),
      logradouro: valores.logradouro.trim(),
      bairro: valores.bairro.trim(),
      uf: valores.uf ?? '',
      municipio: valores.municipio ?? '',
    })
  },
  () => emit('invalido'),
)

function fechar() {
  emit('update:modelValue', false)
}
</script>

<template>
  <v-dialog
    :model-value="modelValue"
    :fullscreen="mobile"
    max-width="760"
    persistent
    scrollable
    @update:model-value="emit('update:modelValue', $event)"
  >
    <v-card>
      <v-card-title class="d-flex align-center pa-4">
        {{ titulo }}
        <v-spacer />
        <v-btn icon="mdi-close" variant="text" size="small" @click="fechar" />
      </v-card-title>
      <v-divider />

      <v-card-text>
        <v-form id="form-alvara" @submit.prevent="salvar">
          <div class="text-subtitle-2 text-medium-emphasis mb-2">Dados do alvará</div>
          <v-row dense>
            <v-col cols="12" md="8">
              <v-text-field
                v-model="requerente"
                v-bind="requerenteProps"
                label="Requerente (nome ou razão social)"
              />
            </v-col>
            <v-col cols="12" md="4">
              <v-text-field
                v-model="documento"
                v-bind="documentoProps"
                label="CPF ou CNPJ"
                maxlength="18"
              />
            </v-col>
            <v-col cols="12" md="4">
              <v-select
                v-model="tipoId"
                v-bind="tipoIdProps"
                :items="tipos"
                item-title="nome"
                item-value="id"
                label="Tipo de alvará"
                no-data-text="Nenhum tipo cadastrado"
              />
            </v-col>
            <v-col cols="12" sm="6" md="4">
              <v-text-field
                v-model.number="valorTaxa"
                v-bind="valorTaxaProps"
                type="number"
                min="0"
                step="0.01"
                prefix="R$"
                label="Valor da taxa"
              />
            </v-col>
            <v-col cols="12" sm="6" md="4">
              <v-text-field
                v-model="dataEmissao"
                v-bind="dataEmissaoProps"
                type="date"
                :max="hojeIso()"
                label="Data de emissão"
              />
            </v-col>
            <v-col cols="12">
              <v-switch
                v-model="ativo"
                color="success"
                inset
                hide-details
                :label="ativo ? 'Alvará ativo' : 'Alvará inativo'"
              />
            </v-col>
          </v-row>

          <div class="text-subtitle-2 text-medium-emphasis mt-4 mb-2">
            Endereço do estabelecimento
          </div>
          <v-alert
            v-if="erroIbge"
            type="warning"
            variant="tonal"
            density="compact"
            class="mb-3"
            :text="erroIbge"
          >
            <template #append>
              <v-btn variant="text" size="small" @click="uf ? carregarMunicipios(uf) : carregarEstados()">
                Tentar de novo
              </v-btn>
            </template>
          </v-alert>
          <v-row dense>
            <v-col cols="12" sm="5" md="4">
              <v-text-field
                v-model="cep"
                v-bind="cepProps"
                label="CEP"
                placeholder="00000-000"
                maxlength="9"
                hint="Digite o CEP para preencher o endereço"
                :loading="buscandoCep"
                append-inner-icon="mdi-magnify"
                @update:model-value="aoDigitarCep"
                @click:append-inner="consultarCep(cep)"
              />
            </v-col>
            <v-col cols="12" sm="7" md="8">
              <v-text-field v-model="logradouro" v-bind="logradouroProps" label="Logradouro" />
            </v-col>
            <v-col cols="12" md="4">
              <v-text-field v-model="bairro" v-bind="bairroProps" label="Bairro" />
            </v-col>
            <v-col cols="12" sm="5" md="3">
              <v-autocomplete
                v-model="uf"
                v-bind="ufProps"
                :items="estados"
                item-title="nome"
                item-value="sigla"
                :loading="carregandoEstados"
                label="Estado"
                no-data-text="Nenhum estado encontrado"
                @update:model-value="aoTrocarUf"
              />
            </v-col>
            <v-col cols="12" sm="7" md="5">
              <v-autocomplete
                v-model="municipio"
                v-bind="municipioProps"
                :items="municipios"
                :loading="carregandoMunicipios"
                :disabled="!uf"
                label="Município"
                no-data-text="Nenhum município encontrado"
              />
            </v-col>
          </v-row>
        </v-form>
      </v-card-text>

      <v-divider />
      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn variant="text" @click="fechar">Cancelar</v-btn>
        <v-btn
          color="primary"
          variant="flat"
          type="submit"
          form="form-alvara"
          prepend-icon="mdi-content-save"
          :loading="salvando"
        >
          Salvar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
