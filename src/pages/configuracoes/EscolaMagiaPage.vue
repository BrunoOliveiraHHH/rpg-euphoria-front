<template>
  <q-page class="q-pa-md rpg-background">
    <div class="row items-center q-mb-lg">
      <div class="col">
        <div class="rpg-title text-gold text-weight-bold q-mb-xs">ESCOLAS DE MAGIA</div>
        <div class="rpg-subtitle text-silver">Domínios arcanos do grimório</div>
      </div>
      <div class="col-auto">
        <q-btn
          class="rpg-button rpg-button-primary"
          icon="add"
          label="Cadastrar Escola"
          @click="abrirDialogNovaEscola"
        />
      </div>
    </div>

    <q-card class="q-mb-lg rpg-parchment">
      <q-card-section class="rpg-parchment-header">
        <div class="text-h6 text-black text-weight-bold">🏫 Filtros de Escolas</div>
      </q-card-section>
      <q-card-section>
        <q-form @submit="buscarEscolas" class="q-gutter-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6 col-md-4">
              <q-input
                v-model="filtroLocal.nome"
                label="Nome da escola"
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
              label="Buscar escolas"
              :loading="store.carregando"
            />
          </div>
        </q-form>
      </q-card-section>
    </q-card>

    <q-card class="rpg-wooden-table">
      <q-card-section class="rpg-table-header">
        <div class="row items-center">
          <div class="col">
            <div class="text-h6 text-gold">
              🏫 Total: {{ store.pagina?.totalElements || 0 }} Escolas
            </div>
          </div>
          <div class="col-auto">
            <q-btn
              class="rpg-button rpg-button-secondary"
              icon="refresh"
              label="Atualizar lista"
              @click="carregarEscolas"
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
          row-key="idEscola"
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
                @click="editarEscola(props.row)"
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
              <div class="text-gold">Consultando os arquimagos...</div>
            </q-inner-loading>
          </template>

          <template #no-data>
            <div class="full-width row flex-center text-gold q-gutter-sm">
              <q-icon size="2em" name="search_off" />
              <span>Nenhuma escola cadastrada...</span>
            </div>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <RpgConfirmModal
      v-model="modalExclusao.show"
      title="REMOVER ESCOLA"
      :message="modalExclusaoMessage"
      type="danger"
      confirm-text="REMOVER"
      cancel-text="RECUAR"
      :loading="store.carregando"
      @confirm="executarExclusao"
    />

    <RpgFormModal
      v-model="modalEscola.show"
      :title="modalEscolaTitle"
      confirm-text="SALVAR ESCOLA"
      cancel-text="CANCELAR"
      :loading="store.carregando"
      @confirm="salvarEscola"
    >
      <template #form>
        <q-form class="q-gutter-md">
          <q-input
            v-model="escolaLocal.nome"
            label="Nome da escola *"
            outlined
            dense
            class="rpg-input"
            :rules="[(v) => !!v || 'O nome é obrigatório']"
          />
        </q-form>
      </template>
    </RpgFormModal>

    <q-inner-loading :showing="store.carregando" class="rpg-loading">
      <div class="text-gold text-weight-bold">Reorganizando o conselho arcano...</div>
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
import { useEscolaMagiaStore } from 'src/stores/escolaMagiaStore';
import type { EscolaMagiaFilter } from 'src/models/filter/EscolaMagiaFilter';
import type { EscolaMagiaDTO } from 'src/models/dto/EscolaMagiaDTO';

const $q = useQuasar();
const store = useEscolaMagiaStore();

const filtroLocal = reactive<EscolaMagiaFilter>({});
const escolaLocal = reactive<Partial<EscolaMagiaDTO>>({});

const modalEscola = reactive({ show: false, modo: 'criar' as 'criar' | 'editar' });
const modalExclusao = reactive({ show: false, escola: null as EscolaMagiaDTO | null });

const modalEscolaTitle = computed(() =>
  modalEscola.modo === 'criar' ? '🏫 CADASTRAR ESCOLA' : '✏️ EDITAR ESCOLA',
);

const modalExclusaoMessage = computed(
  () =>
    `Você está prestes a remover <strong class="text-gold">${modalExclusao.escola?.nome}</strong> do conselho!<br>` +
    '<span class="text-blight">⚠️ Esta ação é irreversível!</span>',
);

const colunasTabelaRpg = [
  { name: 'idEscola', label: '📜 ID', field: 'idEscola', align: 'left' as const, sortable: true },
  { name: 'nome', label: '🏷️ Nome', field: 'nome', align: 'left' as const, sortable: true },
  { name: 'acoes', label: '🔧 Ações', field: 'acoes', align: 'center' as const, sortable: false },
];

const paginacao = computed(() => ({
  page: store.pagina?.number ? store.pagina.number + 1 : 1,
  rowsPerPage: store.pagina?.size || 10,
  rowsNumber: store.pagina?.totalElements || 0,
  sortBy: 'idEscola',
  descending: false,
}));

const carregarEscolas = async () => {
  try {
    await store.buscarEscolasMagia(filtroLocal, {
      page: paginacao.value.page - 1,
      size: paginacao.value.rowsPerPage,
    });
  } catch {
    mostrarNotificacao('Erro ao carregar escolas', 'negative');
  }
};

const buscarEscolas = async () => {
  await carregarEscolas();
};

const limparFiltros = () => {
  Object.keys(filtroLocal).forEach((k) => delete (filtroLocal as any)[k]);
  carregarEscolas();
};

const onRequest = async (props: { pagination: any }) => {
  const { page, rowsPerPage } = props.pagination;
  await store.buscarEscolasMagia(filtroLocal, { page: page - 1, size: rowsPerPage });
};

const abrirDialogNovaEscola = () => {
  Object.keys(escolaLocal).forEach((k) => delete (escolaLocal as any)[k]);
  modalEscola.modo = 'criar';
  modalEscola.show = true;
};

const editarEscola = (e: EscolaMagiaDTO) => {
  Object.assign(escolaLocal, e);
  modalEscola.modo = 'editar';
  modalEscola.show = true;
};

const salvarEscola = async () => {
  try {
    if (modalEscola.modo === 'criar') {
      await store.criarEscolaMagia(escolaLocal as EscolaMagiaDTO);
      mostrarNotificacao('🏫 Escola cadastrada com sucesso!', 'positive');
    } else {
      await store.atualizarEscolaMagia(escolaLocal.idEscola!, escolaLocal as EscolaMagiaDTO);
      mostrarNotificacao('✏️ Escola atualizada com sucesso!', 'positive');
    }
    modalEscola.show = false;
    await carregarEscolas();
  } catch {
    mostrarNotificacao(store.erro || '💀 O ritual falhou!', 'negative');
  }
};

const confirmarExclusao = (e: EscolaMagiaDTO) => {
  modalExclusao.escola = e;
  modalExclusao.show = true;
};

const executarExclusao = async () => {
  if (!modalExclusao.escola?.idEscola) return;
  try {
    await store.removerEscolaMagia(modalExclusao.escola.idEscola);
    mostrarNotificacao('☠️ Escola removida!', 'positive');
    modalExclusao.show = false;
    await carregarEscolas();
  } catch {
    mostrarNotificacao('💀 A remoção falhou!', 'negative');
  }
};

const mostrarNotificacao = (mensagem: string, tipo: 'positive' | 'negative' | 'warning') => {
  $q.notify({ message: mensagem, type: tipo, position: 'top-right', timeout: 4000 });
};

onMounted(() => {
  carregarEscolas();
});
</script>
