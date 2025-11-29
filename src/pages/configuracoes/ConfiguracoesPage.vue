<template>
  <q-page class="q-pa-md rpg-background">
    <div class="row items-center q-mb-lg">
      <div class="col">
        <div class="rpg-title text-gold text-weight-bold q-mb-xs">⚙️ CONFIGURAÇÕES</div>
        <div class="rpg-subtitle text-silver">Ajustes e configurações do reino</div>
      </div>
    </div>

    <AbasComponente :abas="abas" v-model="abaAtiva">
      <router-view />
    </AbasComponente>
  </q-page>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import AbasComponente from 'src/components/AbasComponente.vue';

const route = useRoute();
const abaAtiva = ref('durabilidade');

const abas = [
  { nome: 'durabilidade', descricao: '🛡️ Durabilidade' },
  { nome: 'escolaMagia', descricao: '✨ Escola de Magia' },
  { nome: 'moeda', descricao: '💰 Moeda' },
  { nome: 'ndMonstro', descricao: '🧿 ND Monstro' },
  { nome: 'parametro', descricao: '⚙️ Parâmetro' },
  { nome: 'tipoArmadura', descricao: '🛡️ Tipo Armadura' },
  { nome: 'tipoMonstro', descricao: '👹 Tipo Monstro' },
  { nome: 'tipoVeiculo', descricao: '🏇 Tipo Veículo' },
];

// Sincronizar aba com a rota atual
watch(
  () => route.name,
  (nomeRota) => {
    if (nomeRota && nomeRota !== abaAtiva.value) {
      abaAtiva.value = nomeRota as string;
    }
  },
  { immediate: true },
);
</script>
