<template>
  <q-layout view="lHh Lpr lFf" class="rpg-layout">
    <q-header elevated class="rpg-header">
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Menu"
          class="rpg-menu-btn"
          @click="toggleLeftDrawer"
        />

        <q-toolbar-title class="rpg-title">
          <div class="row items-center">
            <q-icon name="auto_awesome" size="28px" class="q-mr-sm text-gold" />
            <span class="text-gold">RPG EUPHORIA</span>
          </div>
        </q-toolbar-title>

        <div class="rpg-version text-silver">Nível {{ $q.version }}</div>
      </q-toolbar>
    </q-header>

    <RpgDrawer
      :model-value="leftDrawerOpen"
      @logout="abrirLogout"
      @update:model-value="leftDrawerOpen = $event"
    />

    <RpgDialog
      v-model="logoutModal"
      type="danger"
      title="Sair do Reino"
      message="Tem certeza que deseja abandonar o reino?"
      confirm-label="Sim, sair"
      cancel-label="Cancelar"
      @confirm="confirmarLogout"
    />

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import RpgDrawer from 'components/RpgDrawer.vue';
import RpgDialog from 'src/components/RpgDialog.vue';
import { useAuthenticationStore } from 'src/stores/authenticationStore';
import { useRouter } from 'vue-router';

const leftDrawerOpen = ref(false);
const logoutModal = ref(false);
const auth = useAuthenticationStore();
const router = useRouter();

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value;
}

const abrirLogout = () => {
  logoutModal.value = true;
};

const confirmarLogout = async () => {
  auth.logout(); // limpar token, usuário, permissões...
  await router.push({ name: 'login' });
};
</script>
