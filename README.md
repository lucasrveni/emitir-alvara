# Emitir Alvará

Avaliação 2 – FACET-SNP-310 – Frameworks Modernos para Desenvolvimento de Sistemas (2026.2)

## Integrantes

- Lucas da Rosa – @lucasrveni

## Tema

Sistema simples para uma prefeitura controlar os alvarás que emite: funcionamento, construção, reforma, sanitário, eventos e publicidade.

Cada **alvará** guarda:

| Campo | Tipo | Componente |
|---|---|---|
| Requerente (nome ou razão social) | texto | `v-text-field` |
| CPF ou CNPJ | texto | `v-text-field` |
| Tipo de alvará | seleção | `v-select` |
| Valor da taxa | número | `v-text-field` (number) |
| Data de emissão | data | `v-text-field` (date) |
| Ativo | booleano | `v-switch` |
| CEP, logradouro e bairro | texto | `v-text-field` |
| Estado e município | seleção | `v-autocomplete` |

## Funcionalidades

- **CRUD de alvarás** (`/alvaras`): tabela com todos os registros e botões de editar e excluir em cada linha. O cadastro e a edição usam um formulário em diálogo, validado com vee-validate e com mensagens em português. Antes de excluir, o sistema pede confirmação. Depois de salvar ou excluir, aparece um aviso (snackbar).
- **Página de consulta com filtros** (`/consulta`): mostra todos os alvarás em cards, com todos os campos formatados (datas, valores em reais e situação). Tem:
  - busca geral por requerente, CPF/CNPJ, tipo, endereço, CEP e município, sem diferenciar maiúsculas, minúsculas e acentos;
  - filtro por tipo de alvará e por estado;
  - filtro por situação (ativos ou inativos);
  - faixa de valor da taxa (de/até);
  - período de emissão (de/até);
  - botão para limpar todos os filtros, contador de resultados e aviso quando nada é encontrado.

  Os filtros funcionam juntos, num `computed`.
- **APIs consumidas com Axios**:
  - [ViaCEP](https://viacep.com.br): ao digitar o CEP, o formulário preenche logradouro, bairro, estado e município sozinho;
  - [IBGE Localidades](https://servicodados.ibge.gov.br/api/docs/localidades): carrega a lista de estados e, depois de escolher o estado, os municípios.

  As duas APIs mostram indicador de carregamento e avisam quando o CEP não existe ou quando falta conexão.
- **Dados compartilhados e salvos no navegador**: o CRUD e a consulta leem a mesma lista, que fica em `src/services/storage.ts` e é gravada no `localStorage`. Na primeira vez que o sistema abre, ele já vem com 5 alvarás de exemplo.

## Estrutura

```
src/
├── components/
│   ├── AppMenu.vue          menu lateral
│   ├── AlvaraForm.vue       formulário de cadastro/edição (ViaCEP + IBGE)
│   ├── AlvaraCard.vue       card usado na consulta
│   ├── ConfirmDialog.vue    diálogo de confirmação
│   └── FiltrosConsulta.vue  barra de filtros
├── services/
│   ├── storage.ts           leitura e gravação no localStorage
│   ├── localidades.ts       chamadas ao ViaCEP e ao IBGE
│   └── dadosIniciais.ts     alvarás de exemplo
├── views/                   Início, Gerenciar e Consultar
├── router/                  rotas
└── types/                   tipos Alvara e Filtros
```

## Tecnologias

Vue 3, Vite, Vuetify 3, Vue Router, vee-validate e Axios.

## Como executar

É preciso ter o [Node.js](https://nodejs.org) instalado.

```bash
npm install
npm run dev
```

Depois é só abrir o endereço que aparece no terminal (normalmente http://localhost:5173).
