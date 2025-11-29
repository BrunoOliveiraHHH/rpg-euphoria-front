<template>
  <q-dialog v-model="show" persistent>
    <q-card
      class="rpg-modal"
      :class="modalClass"
      :style="`width: ${width}; max-width: ${maxWidth};`"
    >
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
        <q-btn
          flat
          :label="cancelLabel"
          class="rpg-button rpg-button-secondary"
          @click="onCancel"
        />
        <q-btn
          v-if="showConfirm"
          flat
          :label="confirmLabel"
          :class="confirmButtonClass"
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
  type?: 'info' | 'warning' | 'danger' | 'success';
  html?: boolean;
  cancelLabel?: string;
  confirmLabel?: string;
  showConfirm?: boolean;
  loading?: boolean;
  width?: string;
  maxWidth?: string;
}

const props = withDefaults(defineProps<Props>(), {
  type: 'info',
  html: false,
  cancelLabel: 'Cancelar',
  confirmLabel: 'Confirmar',
  showConfirm: true,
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

const modalClass = computed(() => `rpg-modal-${props.type}`);
const confirmButtonClass = computed(() => `rpg-button rpg-button-${props.type}`);

const iconConfig = {
  info: { icon: 'info', color: 'blue' },
  warning: { icon: 'warning', color: 'orange' },
  danger: { icon: 'skull', color: 'red' },
  success: { icon: 'check', color: 'green' },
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

<style scoped>
.rpg-modal {
  border: 3px solid;
  border-radius: 12px;
  overflow: hidden;
}

.rpg-modal-info {
  border-color: #2196f3;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}

.rpg-modal-warning {
  border-color: #ff9800;
  background: linear-gradient(135deg, #2d2b0b 0%, #4a4714 100%);
}

.rpg-modal-danger {
  border-color: #c94c4c;
  background: linear-gradient(135deg, #2d0b0b 0%, #4a1414 100%);
}

.rpg-modal-success {
  border-color: #4caf50;
  background: linear-gradient(135deg, #0b2d0b 0%, #144a14 100%);
}

.rpg-modal-header {
  background: linear-gradient(to right, #8b4513 0%, #a0522d 100%);
  border-bottom: 2px solid #654321;
}

.rpg-modal-body {
  background: linear-gradient(to bottom, #f5e8c8 0%, #e6d2a9 100%);
  color: #3d2b1f;
  font-family: 'Cinzel', 'Times New Roman', serif;
}

.rpg-modal-actions {
  background: linear-gradient(to bottom, #e6d2a9 0%, #d2b48c 100%);
  border-top: 2px solid #8b4513;
}

.rpg-button {
  font-weight: bold;
  text-transform: uppercase;
  border: 2px solid;
  border-radius: 6px;
  transition: all 0.3s ease;
  font-family: 'Cinzel', 'Times New Roman', serif;
}

.rpg-button-info {
  background: linear-gradient(45deg, #2196f3, #64b5f6);
  border-color: #1976d2;
  color: white;
}

.rpg-button-warning {
  background: linear-gradient(45deg, #ff9800, #ffb74d);
  border-color: #f57c00;
  color: white;
}

.rpg-button-danger {
  background: linear-gradient(45deg, #c94c4c, #ff6b6b);
  border-color: #c44545;
  color: white;
}

.rpg-button-success {
  background: linear-gradient(45deg, #4caf50, #66bb6a);
  border-color: #388e3c;
  color: white;
}

.rpg-button-secondary {
  background: linear-gradient(45deg, #4ecdc4, #44a08d);
  border-color: #2c7873;
  color: white;
}

.rpg-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.4);
}
</style>
