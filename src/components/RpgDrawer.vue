<template>
  <q-drawer
    :model-value="modelValue"
    show-if-above
    bordered
    :width="280"
    class="rpg-drawer"
    @update:model-value="onUpdateModelValue"
  >
    <q-scroll-area class="fit">
      <!-- Cabeçalho do Drawer -->
      <div class="rpg-drawer-header">
        <div class="row items-center q-pa-md">
          <q-avatar size="40px" class="rpg-avatar">
            <q-icon name="auto_awesome" size="24px" color="gold" />
          </q-avatar>
          <div class="q-ml-md">
            <div class="text-gold text-weight-bold">Mestre do Reino</div>
            <div class="text-silver text-caption">Administrador</div>
          </div>
        </div>
      </div>

      <q-separator class="rpg-separator" />

      <!-- Menu de Navegação -->
      <q-list padding class="rpg-menu-list">
        <q-item-label header class="rpg-menu-header"> 🗺️ Navegação do Reino </q-item-label>

        <q-item
          clickable
          v-ripple
          class="rpg-menu-item"
          :active="$route.name === 'usuarios' || $route.name === 'usuarios-alt'"
          @click="navigateTo('usuarios')"
        >
          <q-item-section avatar>
            <q-icon name="people" class="rpg-menu-icon" />
          </q-item-section>

          <q-item-section>
            <q-item-label>🧙‍♂️ Grimório de Usuários</q-item-label>
            <q-item-label caption>Gerencie os aventureiros</q-item-label>
          </q-item-section>
        </q-item>

        <q-item
          clickable
          v-ripple
          class="rpg-menu-item"
          :active="$route.name === 'missoes'"
          @click="navigateTo('missoes')"
        >
          <q-item-section avatar>
            <q-icon name="assignment" class="rpg-menu-icon" />
          </q-item-section>

          <q-item-section>
            <q-item-label>⚔️ Missões Épicas</q-item-label>
            <q-item-label caption>Desafios e quests</q-item-label>
          </q-item-section>
        </q-item>

        <q-item
          clickable
          v-ripple
          class="rpg-menu-item"
          :active="$route.name === 'itens'"
          @click="navigateTo('itens')"
        >
          <q-item-section avatar>
            <q-icon name="style" class="rpg-menu-icon" />
          </q-item-section>

          <q-item-section>
            <q-item-label>🎒 Inventário Mágico</q-item-label>
            <q-item-label caption>Itens e equipamentos</q-item-label>
          </q-item-section>
        </q-item>

        <q-item
          clickable
          v-ripple
          class="rpg-menu-item"
          :active="$route.name === 'inimigos'"
          @click="navigateTo('inimigos')"
        >
          <q-item-section avatar>
            <q-icon name="security" class="rpg-menu-icon" />
          </q-item-section>

          <q-item-section>
            <q-item-label>🐉 Bestiário</q-item-label>
            <q-item-label caption>Criaturas e inimigos</q-item-label>
          </q-item-section>
        </q-item>

        <q-item
          clickable
          v-ripple
          class="rpg-menu-item"
          :active="$route.name === 'configuracoes'"
          @click="navigateTo('configuracoes')"
        >
          <q-item-section avatar>
            <q-icon name="settings" class="rpg-menu-icon" />
          </q-item-section>

          <q-item-section>
            <q-item-label>⚙️ Configurações</q-item-label>
            <q-item-label caption>Ajustes do reino</q-item-label>
          </q-item-section>
        </q-item>

        <q-item clickable v-ripple class="rpg-menu-item rpg-menu-logout" @click="$emit('logout')">
          <q-item-section avatar>
            <q-icon name="logout" class="rpg-menu-icon text-red" />
          </q-item-section>

          <q-item-section>
            <q-item-label>🚪 Sair do Reino</q-item-label>
            <q-item-label caption>Encerrar jornada</q-item-label>
          </q-item-section>
        </q-item>
      </q-list>

      <!-- Rodapé do Drawer -->
      <div class="rpg-drawer-footer">
        <q-separator class="rpg-separator" />
        <div class="q-pa-md text-center">
          <div class="text-silver text-caption">Reino RPG Euphoria</div>
          <div class="text-gold text-caption">© 2024 Todos os feitiços reservados</div>
        </div>
      </div>
    </q-scroll-area>
  </q-drawer>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';

interface Props {
  modelValue: boolean;
}

defineProps<Props>();
const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  logout: [];
}>();

const router = useRouter();

const navigateTo = async (routeName: string) => {
  await router.push({ name: routeName });
  emit('update:modelValue', false);
};

const onUpdateModelValue = (value: boolean) => {
  emit('update:modelValue', value);
};
</script>
