<template>
  <q-dialog v-model="show" persistent>
    <q-card class="rpg-modal rpg-modal-primary" :style="style">
      <q-card-section class="rpg-modal-header">
        <div class="text-h6 text-white">
          {{ title }}
        </div>
        <q-space />
        <q-btn icon="close" flat round dense class="text-white" v-close-popup />
      </q-card-section>

      <q-card-section class="rpg-modal-body">
        <slot name="form"></slot>
      </q-card-section>

      <q-card-actions align="right" class="rpg-modal-actions">
        <q-btn flat :label="cancelText" class="rpg-button rpg-button-secondary" v-close-popup />
        <q-btn
          :label="confirmText"
          :class="`rpg-button rpg-button-${confirmType}`"
          :loading="loading"
          @click="onConfirm"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  modelValue: boolean;
  title: string;
  cancelText?: string;
  confirmText?: string;
  confirmType?: 'primary' | 'danger' | 'warning' | 'success' | 'info';
  loading?: boolean;
  width?: string;
  maxWidth?: string;
}

const props = withDefaults(defineProps<Props>(), {
  cancelText: 'Cancelar',
  confirmText: 'Salvar',
  confirmType: 'primary',
  loading: false,
  width: '600px',
  maxWidth: '90vw',
});

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  confirm: [];
}>();

const show = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

const style = computed(() => `width: ${props.width}; max-width: ${props.maxWidth};`);

const onConfirm = () => {
  emit('confirm');
};
</script>
