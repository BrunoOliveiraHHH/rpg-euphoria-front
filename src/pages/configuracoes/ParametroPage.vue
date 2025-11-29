<template>
  <q-page class="q-pa-md rpg-background">
    <div class="row items-center q-mb-lg">
      <div class="col">
        <div class="rpg-title text-gold text-weight-bold q-mb-xs">TÁBUAS DOS PARÂMETROS</div>
        <div class="rpg-subtitle text-silver">Configurações arcanas do sistema</div>
      </div>
      <div class="col-auto">
        <q-btn
          class="rpg-button rpg-button-primary"
          icon="add"
          label="Criar Parâmetro"
          @click="abrirDialogNovoParametro"
        />
      </div>
    </div>

    <q-card class="q-mb-lg rpg-parchment">
      <q-card-section class="rpg-parchment-header">
        <div class="text-h6 text-black text-weight-bold">⚙️ Filtros de Parâmetros</div>
      </q-card-section>
      <q-card-section>
        <q-form @submit="buscarParametros" class="q-gutter-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <q-input
                v-model="filtroLocal.nomParametro"
                label="Nome"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="filtroLocal.desParametro"
                label="Descrição (contém)"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <q-input
                v-model="filtroLocal.datAtualizacaoInicio"
                label="Atualizado a partir de"
                type="date"
                outlined
                dense
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="filtroLocal.datAtualizacaoFim"
                label="Atualizado até"
                type="date"
                outlined
                dense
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
              label="Buscar parâmetros"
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
              ⚙️ Total: {{ store.pagina?.totalElements || 0 }} Parâmetros
            </div>
          </div>
          <div class="col-auto">
            <q-btn
              class="rpg-button rpg-button-secondary"
              icon="refresh"
              label="Atualizar tábuas"
              @click="carregarParametros"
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
          row-key="idParametro"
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
                @click="editarParametro(props.row)"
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
              <div class="text-gold">Lendo inscrições rúnicas...</div>
            </q-inner-loading>
          </template>

          <template #no-data>
            <div class="full-width row flex-center text-gold q-gutter-sm">
              <q-icon size="2em" name="search_off" />
              <span>Nenhum parâmetro encontrado...</span>
            </div>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <RpgConfirmModal
      v-model="modalExclusao.show"
      title="REMOVER PARÂMETRO"
      :message="modalExclusaoMessage"
      type="danger"
      confirm-text="REMOVER"
      cancel-text="RECUAR"
      :loading="store.carregando"
      @confirm="executarExclusao"
    />

    <RpgFormModal
      v-model="modalParametro.show"
      :title="modalParametroTitle"
      confirm-text="SALVAR PARÂMETRO"
      cancel-text="CANCELAR"
      :loading="store.carregando"
      @confirm="salvarParametro"
    >
      <template #form>
        <q-form class="q-gutter-md">
          <q-input
            v-model="parametroLocal.nomParametro"
            label="Nome *"
            outlined
            dense
            class="rpg-input"
            :rules="[(v) => !!v || 'O nome é obrigatório']"
          />
          <q-input
            v-model="parametroLocal.desParametro"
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
      <div class="text-gold text-weight-bold">Atualizando inscrições nas tábuas...</div>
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
import { useParametroStore } from 'src/stores/parametroStore';
import type { ParametroFilter } from 'src/models/filter/ParametroFilter';
import type { ParametroDTO } from 'src/models/dto/ParametroDTO';

const $q = useQuasar();
const store = useParametroStore();

const filtroLocal = reactive<ParametroFilter>({});
const parametroLocal = reactive<Partial<ParametroDTO>>({});

const modalParametro = reactive({ show: false, modo: 'criar' as 'criar' | 'editar' });
const modalExclusao = reactive({ show: false, parametro: null as ParametroDTO | null });

const modalParametroTitle = computed(() =>
  modalParametro.modo === 'criar' ? '⚙️ CRIAR PARÂMETRO' : '✏️ EDITAR PARÂMETRO',
);

const modalExclusaoMessage = computed(
  () =>
    `Você está prestes a remover <strong class="text-gold">${modalExclusao.parametro?.nomParametro}</strong>!<br>` +
    '<span class="text-blight">⚠️ Esta ação é irreversível!</span>',
);

const colunasTabelaRpg = [
  {
    name: 'idParametro',
    label: '📜 ID',
    field: 'idParametro',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'nomParametro',
    label: '🏷️ Nome',
    field: 'nomParametro',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'desParametro',
    label: '📖 Descrição',
    field: 'desParametro',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'datAtualizacao',
    label: '⏱️ Atualização',
    field: 'datAtualizacao',
    align: 'left' as const,
    sortable: true,
  },
  { name: 'acoes', label: '🔧 Ações', field: 'acoes', align: 'center' as const, sortable: false },
];

const paginacao = computed(() => ({
  page: store.pagina?.number ? store.pagina.number + 1 : 1,
  rowsPerPage: store.pagina?.size || 10,
  rowsNumber: store.pagina?.totalElements || 0,
  sortBy: 'idParametro',
  descending: false,
}));

const carregarParametros = async () => {
  try {
    await store.buscarParametros(filtroLocal, {
      page: paginacao.value.page - 1,
      size: paginacao.value.rowsPerPage,
    });
  } catch {
    mostrarNotificacao('Erro ao carregar parâmetros', 'negative');
  }
};

const buscarParametros = async () => {
  await carregarParametros();
};

const limparFiltros = () => {
  Object.keys(filtroLocal).forEach((k) => delete (filtroLocal as any)[k]);
  carregarParametros();
};

const onRequest = async (props: { pagination: any }) => {
  const { page, rowsPerPage } = props.pagination;
  await store.buscarParametros(filtroLocal, { page: page - 1, size: rowsPerPage });
};

const abrirDialogNovoParametro = () => {
  Object.keys(parametroLocal).forEach((k) => delete (parametroLocal as any)[k]);
  modalParametro.modo = 'criar';
  modalParametro.show = true;
};

const editarParametro = (p: ParametroDTO) => {
  Object.assign(parametroLocal, p);
  modalParametro.modo = 'editar';
  modalParametro.show = true;
};

const salvarParametro = async () => {
  try {
    if (modalParametro.modo === 'criar') {
      await store.criarParametro(parametroLocal as ParametroDTO);
      mostrarNotificacao('⚙️ Parâmetro criado com sucesso!', 'positive');
    } else {
      await store.atualizarParametro(parametroLocal.idParametro!, parametroLocal as ParametroDTO);
      mostrarNotificacao('✏️ Parâmetro atualizado com sucesso!', 'positive');
    }
    modalParametro.show = false;
    await carregarParametros();
  } catch {
    mostrarNotificacao(store.erro || '💀 O ritual falhou!', 'negative');
  }
};

const confirmarExclusao = (p: ParametroDTO) => {
  modalExclusao.parametro = p;
  modalExclusao.show = true;
};

const executarExclusao = async () => {
  if (!modalExclusao.parametro?.idParametro) return;
  try {
    await store.removerParametro(modalExclusao.parametro.idParametro);
    mostrarNotificacao('☠️ Parâmetro removido!', 'positive');
    modalExclusao.show = false;
    await carregarParametros();
  } catch {
    mostrarNotificacao('💀 A remoção falhou!', 'negative');
  }
};

const mostrarNotificacao = (mensagem: string, tipo: 'positive' | 'negative' | 'warning') => {
  $q.notify({ message: mensagem, type: tipo, position: 'top-right', timeout: 4000 });
};

onMounted(() => {
  carregarParametros();
});
</script>
