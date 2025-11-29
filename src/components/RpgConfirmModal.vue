<template>
  <q-dialog v-model="show" persistent>
    <q-card class="rpg-modal" :class="`rpg-modal-${type}`" :style="style">
      <q-card-section class="rpg-modal-header">
        <div class="row items-center">
          <q-avatar :icon="icon" :color="iconColor" text-color="white" />
          <span class="q-ml-sm text-h6 text-white">{{ title }}</span>
        </div>
      </q-card-section>

      <q-card-section class="rpg-modal-body">
        <div v-if="html" v-html="message"></div>
        <div v-else class="text-body1">{{ message }}</div>
      </q-card-section>

      <q-card-actions align="right" class="rpg-modal-actions">
        <q-btn flat :label="cancelText" class="rpg-button rpg-button-secondary" @click="onCancel" />
        <q-btn
          flat
          :label="confirmText"
          :class="`rpg-button rpg-button-${type}`"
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
  message: string;
  type?: 'primary' | 'danger' | 'warning' | 'success' | 'info';
  html?: boolean;
  cancelText?: string;
  confirmText?: string;
  loading?: boolean;
  width?: string;
  maxWidth?: string;
}

const props = withDefaults(defineProps<Props>(), {
  type: 'primary',
  html: false,
  cancelText: 'Cancelar',
  confirmText: 'Confirmar',
  loading: false,
  width: '500px',
  maxWidth: '90vw',
});

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  confirm: [];
  cancel: [];
}>();

const show = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

const style = computed(() => `width: ${props.width}; max-width: ${props.maxWidth};`);

const iconConfig = {
  primary: { icon: 'add', color: 'orange' },
  danger: { icon: 'skull', color: 'red' },
  warning: { icon: 'warning', color: 'orange' },
  success: { icon: 'check', color: 'green' },
  info: { icon: 'info', color: 'blue' },
};

const icon = computed(() => iconConfig[props.type].icon);
const iconColor = computed(() => iconConfig[props.type].color);

const onConfirm = () => {
  emit('confirm');
};

const onCancel = () => {
  emit('cancel');
  show.value = false;
};
</script>
