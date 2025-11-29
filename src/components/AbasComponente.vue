<template>
  <div>
    <q-tabs v-model="aba" dense indicator-color="accent" align="left" narrow-indicator>
      <q-tab
        v-for="abaItem in props.abas"
        :key="abaItem.nome"
        :name="abaItem.nome"
        :label="abaItem.descricao"
        no-caps
      />
    </q-tabs>

    <q-separator />

    <div class="aba-content">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

interface ItemAba {
  nome: string;
  descricao: string;
}

const props = defineProps<{
  abas: ItemAba[];
  modelValue?: string;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

const route = useRoute();
const router = useRouter();

const nomesAbas = props.abas.map((a) => a.nome);

const usaRoteamento = computed(() => {
  return route.name && nomesAbas.includes(route.name as string);
});

const aba = ref<string>(props.modelValue ?? props.abas[0]?.nome ?? '');

watch(
  () => props.modelValue,
  (novoValor) => {
    if (novoValor && novoValor !== aba.value) {
      aba.value = novoValor;
    }
  },
);

watch(aba, (novoValor) => {
  emit('update:modelValue', novoValor);

  if (usaRoteamento.value && novoValor !== route.name) {
    router.push({ name: novoValor }).catch(() => {});
  }
});

watch(
  () => route.name,
  (nome) => {
    if (usaRoteamento.value && nome && nome !== aba.value) {
      aba.value = nome as string;
      emit('update:modelValue', nome as string);
    }
  },
  { immediate: true },
);
</script>
