<template>
  <q-page class="q-pa-md rpg-background">
    <!-- Cabeçalho -->
    <div class="row items-center q-mb-lg">
      <div class="col">
        <div class="rpg-title text-gold text-weight-bold q-mb-xs">ARTEFATOS & ITENS</div>
        <div class="rpg-subtitle text-silver">Catalogue os tesouros do reino</div>
      </div>
      <div class="col-auto">
        <q-btn
          class="rpg-button rpg-button-primary"
          icon="add"
          label="Registrar Item"
          @click="abrirDialogNovoItem"
        />
      </div>
    </div>

    <!-- Filtros -->
    <q-card class="q-mb-lg rpg-parchment">
      <q-card-section class="rpg-parchment-header">
        <div class="text-h6 text-black text-weight-bold">🎒 Filtros de Itens</div>
      </q-card-section>
      <q-card-section>
        <q-form @submit="buscarItens" class="q-gutter-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6 col-md-4">
              <q-input
                v-model="filtroLocal.nome"
                label="Nome do item"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-2">
              <q-input
                v-model.number="filtroLocal.custo"
                label="Custo"
                type="number"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-2">
              <q-input
                v-model.number="filtroLocal.moeda"
                label="Moeda (id)"
                type="number"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-2">
              <q-input
                v-model="filtroLocal.peso"
                label="Peso"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-2">
              <q-input
                v-model.number="filtroLocal.durabilidade"
                label="Durabilidade"
                type="number"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12">
              <q-input
                v-model="filtroLocal.descricao"
                label="Descrição (contém)"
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
              label="Buscar itens"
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
            <div class="text-h6 text-gold">
              🎒 Total: {{ store.pagina?.totalElements || 0 }} Itens
            </div>
          </div>
          <div class="col-auto">
            <q-btn
              class="rpg-button rpg-button-secondary"
              icon="refresh"
              label="Atualizar lista"
              @click="carregarItens"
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
          row-key="idItem"
          binary-state-sort
          flat
          bordered
          @request="onRequest"
          class="rpg-table"
        >
          <template #body-cell-durabilidade="props">
            <q-td :props="props">
              <q-badge class="rpg-badge"> {{ props.row.durabilidade }} usos </q-badge>
            </q-td>
          </template>

          <template #body-cell-acoes="props">
            <q-td :props="props" class="q-gutter-xs">
              <q-btn
                icon="visibility"
                class="rpg-action-btn rpg-action-info"
                dense
                size="sm"
                @click="visualizarItem(props.row)"
              >
                <q-tooltip class="rpg-tooltip">Examinar</q-tooltip>
              </q-btn>
              <q-btn
                icon="edit"
                class="rpg-action-btn rpg-action-warning"
                dense
                size="sm"
                @click="editarItem(props.row)"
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
                <q-tooltip class="rpg-tooltip">Descartar</q-tooltip>
              </q-btn>
            </q-td>
          </template>

          <template #loading>
            <q-inner-loading showing class="rpg-loading">
              <div class="text-gold">Organizando mochilas e baús...</div>
            </q-inner-loading>
          </template>

          <template #no-data>
            <div class="full-width row flex-center text-gold q-gutter-sm">
              <q-icon size="2em" name="search_off" />
              <span>Nenhum item encontrado...</span>
            </div>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <!-- Modal Confirmação -->
    <RpgConfirmModal
      v-model="modalExclusao.show"
      title="DESCARTAR ITEM"
      :message="modalExclusaoMessage"
      type="danger"
      confirm-text="DESCARTAR"
      cancel-text="RECUAR"
      :loading="store.carregando"
      @confirm="executarExclusao"
    />

    <!-- Modal Form Item -->
    <RpgFormModal
      v-model="modalItem.show"
      :title="modalItemTitle"
      confirm-text="SALVAR ITEM"
      cancel-text="CANCELAR"
      :loading="store.carregando"
      @confirm="salvarItem"
    >
      <template #form>
        <q-form class="q-gutter-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <q-input
                v-model="itemLocal.nome"
                label="Nome do item *"
                outlined
                dense
                class="rpg-input"
                :rules="[(v) => !!v || 'O nome é obrigatório']"
              />
            </div>
            <div class="col-12 col-sm-3">
              <q-input
                v-model.number="itemLocal.custo"
                label="Custo *"
                type="number"
                outlined
                dense
                class="rpg-input"
                :rules="[(v) => v != null || 'O custo é obrigatório']"
              />
            </div>
            <div class="col-12 col-sm-3">
              <q-input
                v-model.number="itemLocal.moeda"
                label="Moeda (id) *"
                type="number"
                outlined
                dense
                class="rpg-input"
                :rules="[(v) => v != null || 'A moeda é obrigatória']"
              />
            </div>
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-4">
              <q-input v-model="itemLocal.peso" label="Peso" outlined dense class="rpg-input" />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model.number="itemLocal.durabilidade"
                label="Durabilidade"
                type="number"
                outlined
                dense
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model="itemLocal.descricao"
                label="Descrição"
                outlined
                dense
                class="rpg-input"
              />
            </div>
          </div>
        </q-form>
      </template>
    </RpgFormModal>

    <!-- Modal Visualização -->
    <RpgConfirmModal
      v-model="modalVisualizacao.show"
      title="📖 FICHA DO ITEM"
      :message="modalVisualizacaoMessage"
      type="info"
      confirm-text="FECHAR"
      :show-confirm="true"
      :show-cancel="false"
      @confirm="modalVisualizacao.show = false"
    />

    <q-inner-loading :showing="store.carregando" class="rpg-loading">
      <div class="text-gold text-weight-bold">Consultando o inventário real...</div>
      <q-spinner-gears size="50px" color="gold" />
    </q-inner-loading>
  </q-page>
</template>

<script setup lang="ts">
/* eslint-disable */
import { reactive, onMounted, computed } from 'vue';
import { useQuasar } from 'quasar';
import RpgConfirmModal from 'components/RpgConfirmModal.vue';
import RpgFormModal from 'components/RpgFormModal.vue';
import { useItemStore } from 'src/stores/itemStore';
import type { ItemFilter } from 'src/models/filter/ItemFilter';
import type { ItemDTO } from 'src/models/dto/ItemDTO';

const $q = useQuasar();
const store = useItemStore();

const filtroLocal = reactive<ItemFilter>({});
const itemLocal = reactive<Partial<ItemDTO>>({});

const modalItem = reactive({ show: false, modo: 'criar' as 'criar' | 'editar' });
const modalExclusao = reactive({ show: false, item: null as ItemDTO | null });
const modalVisualizacao = reactive({ show: false, item: null as ItemDTO | null });

const modalItemTitle = computed(() =>
  modalItem.modo === 'criar' ? '🎒 REGISTRAR ITEM' : '✏️ EDITAR ITEM',
);

const modalExclusaoMessage = computed(
  () =>
    `Você está prestes a descartar <strong class="text-gold">${modalExclusao.item?.nome}</strong>!<br>` +
    '<span class="text-blight">⚠️ Esta ação é irreversível!</span>',
);

const modalVisualizacaoMessage = computed(() => {
  if (!modalVisualizacao.item) return '';
  const i = modalVisualizacao.item;
  return `
    <div class="rpg-dialog-text"><strong>📜 ID:</strong> ${i.idItem}</div>
    <div class="rpg-dialog-text"><strong>🏷️ Nome:</strong> ${i.nome}</div>
    <div class="rpg-dialog-text"><strong>💰 Custo:</strong> ${i.custo} (moeda: ${i.moeda})</div>
    <div class="rpg-dialog-text"><strong>⚖️ Peso:</strong> ${i.peso || '-'}</div>
    <div class="rpg-dialog-text"><strong>🛡️ Durabilidade:</strong> ${i.durabilidade || '-'}</div>
    <div class="rpg-dialog-text"><strong>📖 Descrição:</strong> ${i.descricao || '-'}</div>
  `;
});

const colunasTabelaRpg = [
  { name: 'idItem', label: '📜 ID', field: 'idItem', align: 'left' as const, sortable: true },
  { name: 'nome', label: '🏷️ Nome', field: 'nome', align: 'left' as const, sortable: true },
  { name: 'custo', label: '💰 Custo', field: 'custo', align: 'left' as const, sortable: true },
  { name: 'peso', label: '⚖️ Peso', field: 'peso', align: 'left' as const, sortable: true },
  {
    name: 'durabilidade',
    label: '🛡️ Durabilidade',
    field: 'durabilidade',
    align: 'center' as const,
    sortable: true,
  },
  { name: 'acoes', label: '🔧 Ações', field: 'acoes', align: 'center' as const, sortable: false },
];

const paginacao = computed(() => ({
  page: store.pagina?.number ? store.pagina.number + 1 : 1,
  rowsPerPage: store.pagina?.size || 10,
  rowsNumber: store.pagina?.totalElements || 0,
  sortBy: 'idItem',
  descending: false,
}));

const carregarItens = async () => {
  try {
    await store.buscarItems(filtroLocal, {
      page: paginacao.value.page - 1,
      size: paginacao.value.rowsPerPage,
    });
  } catch {
    mostrarNotificacao('Erro ao carregar itens', 'negative');
  }
};

const buscarItens = async () => {
  await carregarItens();
};

const limparFiltros = () => {
  Object.keys(filtroLocal).forEach((k) => delete (filtroLocal as any)[k]);
  carregarItens();
};

const onRequest = async (props: { pagination: any }) => {
  const { page, rowsPerPage } = props.pagination;
  await store.buscarItems(filtroLocal, { page: page - 1, size: rowsPerPage });
};

const abrirDialogNovoItem = () => {
  Object.keys(itemLocal).forEach((k) => delete (itemLocal as any)[k]);
  modalItem.modo = 'criar';
  modalItem.show = true;
};

const editarItem = (item: ItemDTO) => {
  Object.assign(itemLocal, item);
  modalItem.modo = 'editar';
  modalItem.show = true;
};

const visualizarItem = async (item: ItemDTO) => {
  try {
    await store.carregarPorId(item.idItem!);
    modalVisualizacao.item = store.itemSelecionado;
    modalVisualizacao.show = true;
  } catch {
    mostrarNotificacao('Erro ao carregar dados do item', 'negative');
  }
};

const salvarItem = async () => {
  try {
    if (modalItem.modo === 'criar') {
      await store.criarItem(itemLocal as ItemDTO);
      mostrarNotificacao('🎒 Item registrado com sucesso!', 'positive');
    } else {
      await store.atualizarItem(itemLocal.idItem!, itemLocal as ItemDTO);
      mostrarNotificacao('✏️ Item atualizado com sucesso!', 'positive');
    }
    modalItem.show = false;
    await carregarItens();
  } catch {
    mostrarNotificacao(store.erro || '💀 O ritual falhou!', 'negative');
  }
};

const confirmarExclusao = (item: ItemDTO) => {
  modalExclusao.item = item;
  modalExclusao.show = true;
};

const executarExclusao = async () => {
  if (!modalExclusao.item?.idItem) return;
  try {
    await store.removerItem(modalExclusao.item.idItem);
    mostrarNotificacao('☠️ Item descartado!', 'positive');
    modalExclusao.show = false;
    await carregarItens();
  } catch {
    mostrarNotificacao('💀 O descarte falhou!', 'negative');
  }
};

const mostrarNotificacao = (mensagem: string, tipo: 'positive' | 'negative' | 'warning') => {
  $q.notify({ message: mensagem, type: tipo, position: 'top-right', timeout: 4000 });
};

onMounted(() => {
  carregarItens();
});
</script>
