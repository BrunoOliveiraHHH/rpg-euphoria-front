<template>
  <div class="rpg-screen">
    <div class="rpg-login-container">
      <div class="rpg-title">Portal de Entrada do Reino</div>

      <q-form @submit="fazerLogin" class="rpg-login-box">
        <q-input v-model="username" label="Nome de Aventureiro" outlined dense class="rpg-input" />

        <q-input
          v-model="password"
          label="Senha Arcana"
          type="password"
          outlined
          dense
          class="rpg-input"
        />

        <div class="rpg-actions">
          <q-btn
            type="submit"
            :loading="auth.estaCarregando"
            unelevated
            class="rpg-btn"
            label="Entrar no Reino"
          />
        </div>

        <transition name="fade">
          <div v-if="auth.temErro" class="rpg-error">⚠ {{ auth.erro }}</div>
        </transition>
      </q-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthenticationStore } from 'src/stores/authenticationStore';
import type { UsuarioAutenticacaoDTO } from 'src/models/UsuarioAutenticacaoDTO';

const router = useRouter();
const auth = useAuthenticationStore();

const username = ref('');
const password = ref('');

async function fazerLogin() {
  try {
    const credentials = {
      username: username.value,
      password: password.value,
    } as UsuarioAutenticacaoDTO;

    await auth.login(credentials);

    await router.push('/');
  } catch (e) {
    console.error('Erro ao logar:', e);
  }
}
</script>
