<template>
  <q-page class="q-pa-md rpg-background">
    <div class="row items-center q-mb-lg">
      <div class="col">
        <div class="rpg-title text-gold text-weight-bold q-mb-xs">TIPOS DE MONSTRO</div>
        <div class="rpg-subtitle text-silver">Categorias para o bestiário</div>
      </div>
      <div class="col-auto">
        <q-btn
          class="rpg-button rpg-button-primary"
          icon="add"
          label="Cadastrar Tipo"
          @click="abrirDialogNovoTipo"
        />
      </div>
    </div>

    <q-card class="q-mb-lg rpg-parchment">
      <q-card-section class="rpg-parchment-header">
        <div class="text-h6 text-black text-weight-bold">👹 Filtros de Tipos</div>
      </q-card-section>
      <q-card-section>
        <q-form @submit="buscarTipos" class="q-gutter-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <q-input
                v-model="filtroLocal.nome"
                label="Nome do tipo"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6">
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
              label="Buscar tipos"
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
              👹 Total: {{ store.pagina?.totalElements || 0 }} Tipos de Monstro
            </div>
          </div>
          <div class="col-auto">
            <q-btn
              class="rpg-button rpg-button-secondary"
              icon="refresh"
              label="Atualizar lista"
              @click="carregarTipos"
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
          row-key="idTipoMonstro"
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
                @click="editarTipo(props.row)"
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
              <div class="text-gold">Consultando caçadores de monstros...</div>
            </q-inner-loading>
          </template>

          <template #no-data>
            <div class="full-width row flex-center text-gold q-gutter-sm">
              <q-icon size="2em" name="search_off" />
              <span>Nenhum tipo de monstro cadastrado...</span>
            </div>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <RpgConfirmModal
      v-model="modalExclusao.show"
      title="REMOVER TIPO DE MONSTRO"
      :message="modalExclusaoMessage"
      type="danger"
      confirm-text="REMOVER"
      cancel-text="RECUAR"
      :loading="store.carregando"
      @confirm="executarExclusao"
    />

    <RpgFormModal
      v-model="modalTipo.show"
      :title="modalTipoTitle"
      confirm-text="SALVAR TIPO"
      cancel-text="CANCELAR"
      :loading="store.carregando"
      @confirm="salvarTipo"
    >
      <template #form>
        <q-form class="q-gutter-md">
          <q-input
            v-model="tipoLocal.nome"
            label="Nome do tipo *"
            outlined
            dense
            class="rpg-input"
            :rules="[(v) => !!v || 'O nome é obrigatório']"
          />
          <q-input
            v-model="tipoLocal.descricao"
            label="Descrição"
            type="textarea"
            outlined
            autogrow
            class="rpg-input"
          />
        </q-form>
      </template>
    </RpgFormModal>

    <q-inner-loading :showing="store.carregando" class="rpg-loading">
      <div class="text-gold text-weight-bold">Classificando criaturas...</div>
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
import { useTipoMonstroStore } from 'src/stores/tipoMonstroStore';
import type { TipoMonstroFilter } from 'src/models/filter/TipoMonstroFilter';
import type { TipoMonstroDTO } from 'src/models/dto/TipoMonstroDTO';

const $q = useQuasar();
const store = useTipoMonstroStore();

const filtroLocal = reactive<TipoMonstroFilter>({});
const tipoLocal = reactive<Partial<TipoMonstroDTO>>({});

const modalTipo = reactive({ show: false, modo: 'criar' as 'criar' | 'editar' });
const modalExclusao = reactive({ show: false, tipo: null as TipoMonstroDTO | null });

const modalTipoTitle = computed(() =>
  modalTipo.modo === 'criar' ? '👹 CADASTRAR TIPO DE MONSTRO' : '✏️ EDITAR TIPO DE MONSTRO',
);

const modalExclusaoMessage = computed(
  () =>
    `Você está prestes a remover <strong class="text-gold">${modalExclusao.tipo?.nome}</strong> do bestiário!<br>` +
    '<span class="text-blight">⚠️ Esta ação é irreversível!</span>',
);

const colunasTabelaRpg = [
  {
    name: 'idTipoMonstro',
    label: '📜 ID',
    field: 'idTipoMonstro',
    align: 'left' as const,
    sortable: true,
  },
  { name: 'nome', label: '🏷️ Nome', field: 'nome', align: 'left' as const, sortable: true },
  {
    name: 'descricao',
    label: '📖 Descrição',
    field: 'descricao',
    align: 'left' as const,
    sortable: true,
  },
  { name: 'acoes', label: '🔧 Ações', field: 'acoes', align: 'center' as const, sortable: false },
];

const paginacao = computed(() => ({
  page: store.pagina?.number ? store.pagina.number + 1 : 1,
  rowsPerPage: store.pagina?.size || 10,
  rowsNumber: store.pagina?.totalElements || 0,
  sortBy: 'idTipoMonstro',
  descending: false,
}));

const carregarTipos = async () => {
  try {
    await store.buscarTiposMonstro(filtroLocal, {
      page: paginacao.value.page - 1,
      size: paginacao.value.rowsPerPage,
    });
  } catch {
    mostrarNotificacao('Erro ao carregar tipos de monstro', 'negative');
  }
};

const buscarTipos = async () => {
  await carregarTipos();
};

const limparFiltros = () => {
  Object.keys(filtroLocal).forEach((k) => delete (filtroLocal as any)[k]);
  carregarTipos();
};

const onRequest = async (props: { pagination: any }) => {
  const { page, rowsPerPage } = props.pagination;
  await store.buscarTiposMonstro(filtroLocal, { page: page - 1, size: rowsPerPage });
};

const abrirDialogNovoTipo = () => {
  Object.keys(tipoLocal).forEach((k) => delete (tipoLocal as any)[k]);
  modalTipo.modo = 'criar';
  modalTipo.show = true;
};

const editarTipo = (t: TipoMonstroDTO) => {
  Object.assign(tipoLocal, t);
  modalTipo.modo = 'editar';
  modalTipo.show = true;
};

const salvarTipo = async () => {
  try {
    if (modalTipo.modo === 'criar') {
      await store.criarTipoMonstro(tipoLocal as TipoMonstroDTO);
      mostrarNotificacao('👹 Tipo de monstro cadastrado!', 'positive');
    } else {
      await store.atualizarTipoMonstro(tipoLocal.idTipoMonstro!, tipoLocal as TipoMonstroDTO);
      mostrarNotificacao('✏️ Tipo de monstro atualizado!', 'positive');
    }
    modalTipo.show = false;
    await carregarTipos();
  } catch {
    mostrarNotificacao(store.erro || '💀 O ritual falhou!', 'negative');
  }
};

const confirmarExclusao = (t: TipoMonstroDTO) => {
  modalExclusao.tipo = t;
  modalExclusao.show = true;
};

const executarExclusao = async () => {
  if (!modalExclusao.tipo?.idTipoMonstro) return;
  try {
    await store.removerTipoMonstro(modalExclusao.tipo.idTipoMonstro);
    mostrarNotificacao('☠️ Tipo de monstro removido!', 'positive');
    modalExclusao.show = false;
    await carregarTipos();
  } catch {
    mostrarNotificacao('💀 A remoção falhou!', 'negative');
  }
};

const mostrarNotificacao = (mensagem: string, tipo: 'positive' | 'negative' | 'warning') => {
  $q.notify({ message: mensagem, type: tipo, position: 'top-right', timeout: 4000 });
};

onMounted(() => {
  carregarTipos();
});
</script>
