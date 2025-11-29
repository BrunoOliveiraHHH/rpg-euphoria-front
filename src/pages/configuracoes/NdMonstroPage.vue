<template>
  <q-page class="q-pa-md rpg-background">
    <!-- Cabeçalho -->
    <div class="row items-center q-mb-lg">
      <div class="col">
        <div class="rpg-title text-gold text-weight-bold q-mb-xs">ND DOS MONSTROS</div>
        <div class="rpg-subtitle text-silver">Balanceie o desafio das criaturas</div>
      </div>
      <div class="col-auto">
        <q-btn
          class="rpg-button rpg-button-primary"
          icon="add"
          label="Cadastrar ND"
          @click="abrirDialogNovoNd"
        />
      </div>
    </div>

    <!-- Filtros -->
    <q-card class="q-mb-lg rpg-parchment">
      <q-card-section class="rpg-parchment-header">
        <div class="text-h6 text-black text-weight-bold">📊 Filtros de ND</div>
      </q-card-section>
      <q-card-section>
        <q-form @submit="buscarNds" class="q-gutter-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-3">
              <q-input
                v-model.number="filtroLocal.idNdMonstro"
                label="ID"
                type="number"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-3">
              <q-input
                v-model="filtroLocal.nd"
                label="ND (contém)"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-3">
              <q-input
                v-model="filtroLocal.bp"
                label="BP (contém)"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-3">
              <q-input
                v-model="filtroLocal.xp"
                label="XP (contém)"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
          </div>

          <div class="row justify-end q-gutter-sm">
            <q-btn
              type="reset"
              class="rpg-button rpg-button-secondary"
              label="Limpar pergaminho"
              @click="limparFiltros"
            />
            <q-btn
              type="submit"
              class="rpg-button rpg-button-primary"
              icon="search"
              label="Buscar ND"
              :loading="store.carregando"
            />
          </div>
        </q-form>
      </q-card-section>
    </q-card>

    <!-- Tabela -->
    <q-card class="rpg-wooden-table">
      <q-card-section class="rpg-table-header">
        <div class="row items-center">
          <div class="col">
            <div class="text-h6 text-gold">📊 Total: {{ store.pagina?.totalElements || 0 }} ND</div>
          </div>
          <div class="col-auto">
            <q-btn
              class="rpg-button rpg-button-secondary"
              icon="refresh"
              label="Atualizar lista"
              @click="carregarNds"
            />
          </div>
        </div>
      </q-card-section>

      <q-separator class="rpg-separator" />

      <q-card-section class="q-pa-none rpg-parchment">
        <q-table
          :rows="store.lista"
          :columns="colunasTabelaRpg"
          :loading="store.carregando"
          :pagination="paginacao"
          row-key="idNdMonstro"
          binary-state-sort
          flat
          bordered
          @request="onRequest"
          class="rpg-table"
        >
          <template #body-cell-acoes="props">
            <q-td :props="props" class="q-gutter-xs">
              <q-btn
                icon="edit"
                class="rpg-action-btn rpg-action-warning"
                dense
                size="sm"
                @click="editarNd(props.row)"
              >
                <q-tooltip class="rpg-tooltip">Editar</q-tooltip>
              </q-btn>
              <q-btn
                icon="delete"
                class="rpg-action-btn rpg-action-danger"
                dense
                size="sm"
                @click="confirmarExclusao(props.row)"
              >
                <q-tooltip class="rpg-tooltip">Remover</q-tooltip>
              </q-btn>
            </q-td>
          </template>

          <template #loading>
            <q-inner-loading showing class="rpg-loading">
              <div class="text-gold">Consultando tabelas de XP...</div>
            </q-inner-loading>
          </template>

          <template #no-data>
            <div class="full-width row flex-center text-gold q-gutter-sm">
              <q-icon size="2em" name="search_off" />
              <span>Nenhum ND cadastrado...</span>
            </div>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <RpgConfirmModal
      v-model="modalExclusao.show"
      title="REMOVER ND"
      :message="modalExclusaoMessage"
      type="danger"
      confirm-text="REMOVER"
      cancel-text="RECUAR"
      :loading="store.carregando"
      @confirm="executarExclusao"
    />

    <RpgFormModal
      v-model="modalNd.show"
      :title="modalNdTitle"
      confirm-text="SALVAR ND"
      cancel-text="CANCELAR"
      :loading="store.carregando"
      @confirm="salvarNd"
    >
      <template #form>
        <q-form class="q-gutter-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-4">
              <q-input
                v-model="ndLocal.nd"
                label="ND *"
                outlined
                dense
                class="rpg-input"
                :rules="[(v) => !!v || 'O ND é obrigatório']"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model="ndLocal.bp"
                label="BP *"
                outlined
                dense
                class="rpg-input"
                :rules="[(v) => !!v || 'O BP é obrigatório']"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model="ndLocal.xp"
                label="XP *"
                outlined
                dense
                class="rpg-input"
                :rules="[(v) => !!v || 'O XP é obrigatório']"
              />
            </div>
          </div>
        </q-form>
      </template>
    </RpgFormModal>

    <q-inner-loading :showing="store.carregando" class="rpg-loading">
      <div class="text-gold text-weight-bold">Equilibrando o desafio das criaturas...</div>
      <q-spinner-gears size="50px" color="gold" />
    </q-inner-loading>
  </q-page>
</template>

<script setup lang="ts">
/* eslint-disable */
import { reactive, computed, onMounted } from 'vue';
import { useQuasar } from 'quasar';
import RpgConfirmModal from 'components/RpgConfirmModal.vue';
import RpgFormModal from 'components/RpgFormModal.vue';
import { useNdMonstroStore } from 'src/stores/ndMonstroStore';
import type { NdMonstroFilter } from 'src/models/filter/NdMonstroFilter';
import type { NdMonstroDTO } from 'src/models/dto/NdMonstroDTO';

const $q = useQuasar();
const store = useNdMonstroStore();

const filtroLocal = reactive<NdMonstroFilter>({});
const ndLocal = reactive<Partial<NdMonstroDTO>>({});

const modalNd = reactive({
  show: false,
  modo: 'criar' as 'criar' | 'editar',
});
const modalExclusao = reactive({
  show: false,
  nd: null as NdMonstroDTO | null,
});

const modalNdTitle = computed(() =>
  modalNd.modo === 'criar' ? '📊 CADASTRAR ND' : '✏️ EDITAR ND',
);

const modalExclusaoMessage = computed(
  () =>
    `Você está prestes a remover o ND <strong class="text-gold">${modalExclusao.nd?.nd}</strong>!<br>` +
    '<span class="text-blight">⚠️ Esta ação é irreversível!</span>',
);

const colunasTabelaRpg = [
  {
    name: 'idNdMonstro',
    label: '📜 ID',
    field: 'idNdMonstro',
    align: 'left' as const,
    sortable: true,
  },
  { name: 'nd', label: '📊 ND', field: 'nd', align: 'left' as const, sortable: true },
  { name: 'bp', label: '⚔️ BP', field: 'bp', align: 'left' as const, sortable: true },
  { name: 'xp', label: '⭐ XP', field: 'xp', align: 'left' as const, sortable: true },
  { name: 'acoes', label: '🔧 Ações', field: 'acoes', align: 'center' as const, sortable: false },
];

const paginacao = computed(() => ({
  page: store.pagina?.number ? store.pagina.number + 1 : 1,
  rowsPerPage: store.pagina?.size || 10,
  rowsNumber: store.pagina?.totalElements || 0,
  sortBy: 'idNdMonstro',
  descending: false,
}));

const carregarNds = async () => {
  try {
    await store.buscarNdMonstros(filtroLocal, {
      page: paginacao.value.page - 1,
      size: paginacao.value.rowsPerPage,
    });
  } catch {
    mostrarNotificacao('Erro ao carregar ND', 'negative');
  }
};

const buscarNds = async () => {
  await carregarNds();
};

const limparFiltros = () => {
  Object.keys(filtroLocal).forEach((k) => delete (filtroLocal as any)[k]);
  carregarNds();
};

const onRequest = async (props: { pagination: any }) => {
  const { page, rowsPerPage } = props.pagination;
  await store.buscarNdMonstros(filtroLocal, { page: page - 1, size: rowsPerPage });
};

const abrirDialogNovoNd = () => {
  Object.keys(ndLocal).forEach((k) => delete (ndLocal as any)[k]);
  modalNd.modo = 'criar';
  modalNd.show = true;
};

const editarNd = (n: NdMonstroDTO) => {
  Object.assign(ndLocal, n);
  modalNd.modo = 'editar';
  modalNd.show = true;
};

const salvarNd = async () => {
  try {
    if (modalNd.modo === 'criar') {
      await store.criarNdMonstro(ndLocal as NdMonstroDTO);
      mostrarNotificacao('📊 ND cadastrado com sucesso!', 'positive');
    } else {
      await store.atualizarNdMonstro(ndLocal.idNdMonstro!, ndLocal as NdMonstroDTO);
      mostrarNotificacao('✏️ ND atualizado com sucesso!', 'positive');
    }
    modalNd.show = false;
    await carregarNds();
  } catch {
    mostrarNotificacao(store.erro || '💀 O ritual falhou!', 'negative');
  }
};

const confirmarExclusao = (n: NdMonstroDTO) => {
  modalExclusao.nd = n;
  modalExclusao.show = true;
};

const executarExclusao = async () => {
  if (!modalExclusao.nd?.idNdMonstro) return;
  try {
    await store.removerNdMonstro(modalExclusao.nd.idNdMonstro);
    mostrarNotificacao('☠️ ND removido!', 'positive');
    modalExclusao.show = false;
    await carregarNds();
  } catch {
    mostrarNotificacao('💀 A remoção falhou!', 'negative');
  }
};

const mostrarNotificacao = (mensagem: string, tipo: 'positive' | 'negative' | 'warning') => {
  $q.notify({ message: mensagem, type: tipo, position: 'top-right', timeout: 4000 });
};

onMounted(() => {
  carregarNds();
});
</script>
