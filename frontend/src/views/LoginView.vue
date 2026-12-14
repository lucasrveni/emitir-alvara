<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { mensagemErro } from '@/services/api'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const email = ref('')
const senha = ref('')
const mostrarSenha = ref(false)
const carregando = ref(false)
const erro = ref('')
const formValido = ref(false)

const regras = {
  email: [
    (v: string) => !!v?.trim() || 'Informe o e-mail',
    (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v?.trim()) || 'E-mail inválido',
  ],
  senha: [(v: string) => !!v || 'Informe a senha'],
}

async function entrar() {
  if (!formValido.value) return
  carregando.value = true
  erro.value = ''
  try {
    await auth.login(email.value.trim(), senha.value)
    const destino = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    router.push(destino)
  } catch (e) {
    erro.value = mensagemErro(e, 'Não foi possível fazer login. Tente novamente.')
  } finally {
    carregando.value = false
  }
}
</script>

<template>
  <v-container class="fill-height" style="max-width: 440px">
    <v-card class="w-100 pa-2" elevation="4">
      <v-card-item class="text-center pt-6">
        <v-icon icon="mdi-file-certificate-outline" size="48" color="primary" />
        <v-card-title class="text-h5 mt-2">Emitir Alvará</v-card-title>
        <v-card-subtitle>Entre com seu usuário da prefeitura</v-card-subtitle>
      </v-card-item>

      <v-card-text>
        <v-alert
          v-if="route.query.expirou && !erro"
          type="info"
          variant="tonal"
          density="compact"
          class="mb-4"
          text="Sua sessão expirou. Faça login novamente."
        />
        <v-alert v-if="erro" type="error" variant="tonal" density="compact" class="mb-4" :text="erro" />

        <v-form v-model="formValido" @submit.prevent="entrar">
          <v-text-field
            v-model="email"
            :rules="regras.email"
            label="E-mail"
            type="email"
            prepend-inner-icon="mdi-email-outline"
            autocomplete="username"
            class="mb-2"
          />
          <v-text-field
            v-model="senha"
            :rules="regras.senha"
            label="Senha"
            :type="mostrarSenha ? 'text' : 'password'"
            prepend-inner-icon="mdi-lock-outline"
            :append-inner-icon="mostrarSenha ? 'mdi-eye-off' : 'mdi-eye'"
            autocomplete="current-password"
            @click:append-inner="mostrarSenha = !mostrarSenha"
          />
          <v-btn
            type="submit"
            color="primary"
            size="large"
            block
            class="mt-4"
            :loading="carregando"
            :disabled="!formValido"
          >
            Entrar
          </v-btn>
        </v-form>
      </v-card-text>
    </v-card>
  </v-container>
</template>
