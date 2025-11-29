<template>
  <q-page class="q-pa-md rpg-background">
    <!-- Cabeçalho -->
    <div class="row items-center q-mb-lg">
      <div class="col">
        <div class="rpg-title text-gold text-weight-bold q-mb-xs">GRIMÓRIO ARCANO</div>
        <div class="rpg-subtitle text-silver">Catalogue e aprimore os feitiços do reino</div>
      </div>
      <div class="col-auto">
        <q-btn
          class="rpg-button rpg-button-primary"
          icon="add"
          label="Registrar Magia"
          @click="abrirDialogNovaMagia"
        />
      </div>
    </div>

    <!-- Filtros -->
    <q-card class="q-mb-lg rpg-parchment">
      <q-card-section class="rpg-parchment-header">
        <div class="text-h6 text-black text-weight-bold">🔮 Filtros do Grimório</div>
      </q-card-section>
      <q-card-section>
        <q-form @submit="buscarMagias" class="q-gutter-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6 col-md-4">
              <q-input
                v-model="filtroLocal.nome"
                label="Nome da magia"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-2">
              <q-input
                v-model.number="filtroLocal.nivel"
                label="Nível"
                type="number"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-3">
              <q-input
                v-model.number="filtroLocal.escola"
                label="Escola (id)"
                type="number"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-3">
              <q-input
                v-model="filtroLocal.alcance"
                label="Alcance"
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
                v-model="filtroLocal.tempodeconjuracao"
                label="Tempo de conjuração"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="filtroLocal.duracao"
                label="Duração"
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
                v-model="filtroLocal.componentes"
                label="Componentes (contém)"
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
              label="Buscar no grimório"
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
              📚 Total: {{ store.pagina?.totalElements || 0 }} Magias
            </div>
          </div>
          <div class="col-auto">
            <q-btn
              class="rpg-button rpg-button-secondary"
              icon="refresh"
              label="Atualizar grimório"
              @click="carregarMagias"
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
          row-key="idMagia"
          binary-state-sort
          flat
          bordered
          @request="onRequest"
          class="rpg-table"
        >
          <template #body-cell-nivel="props">
            <q-td :props="props">
              <q-badge class="rpg-badge rpg-badge-success"> Nível {{ props.row.nivel }} </q-badge>
            </q-td>
          </template>

          <template #body-cell-escola="props">
            <q-td :props="props">
              <q-badge class="rpg-badge rpg-badge-warning">
                Escola #{{ props.row.escola }}
              </q-badge>
            </q-td>
          </template>

          <template #body-cell-acoes="props">
            <q-td :props="props" class="q-gutter-xs">
              <q-btn
                icon="visibility"
                class="rpg-action-btn rpg-action-info"
                dense
                size="sm"
                @click="visualizarMagia(props.row)"
              >
                <q-tooltip class="rpg-tooltip">Examinar</q-tooltip>
              </q-btn>
              <q-btn
                icon="edit"
                class="rpg-action-btn rpg-action-warning"
                dense
                size="sm"
                @click="editarMagia(props.row)"
              >
                <q-tooltip class="rpg-tooltip">Reescrever</q-tooltip>
              </q-btn>
              <q-btn
                icon="delete"
                class="rpg-action-btn rpg-action-danger"
                dense
                size="sm"
                @click="confirmarExclusao(props.row)"
              >
                <q-tooltip class="rpg-tooltip">Apagar do grimório</q-tooltip>
              </q-btn>
            </q-td>
          </template>

          <template #loading>
            <q-inner-loading showing class="rpg-loading">
              <div class="text-gold">Consultando magos anciãos...</div>
            </q-inner-loading>
          </template>

          <template #no-data>
            <div class="full-width row flex-center text-gold q-gutter-sm">
              <q-icon size="2em" name="search_off" />
              <span>Nenhuma magia encontrada...</span>
            </div>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <!-- Modal de Confirmação de Exclusão -->
    <RpgConfirmModal
      v-model="modalExclusao.show"
      title="APAGAR MAGIA"
      :message="modalExclusaoMessage"
      type="danger"
      confirm-text="APAGAR"
      cancel-text="RECUAR"
      :loading="store.carregando"
      @confirm="executarExclusao"
    />

    <!-- Modal de Magia -->
    <RpgFormModal
      v-model="modalMagia.show"
      :title="modalMagiaTitle"
      confirm-text="SALVAR MAGIA"
      cancel-text="CANCELAR"
      :loading="store.carregando"
      @confirm="salvarMagia"
    >
      <template #form>
        <q-form class="q-gutter-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <q-input
                v-model="magiaLocal.nome"
                label="Nome da magia *"
                outlined
                dense
                class="rpg-input"
                :rules="[(val) => !!val || 'O nome é obrigatório']"
              />
            </div>
            <div class="col-12 col-sm-3">
              <q-input
                v-model.number="magiaLocal.nivel"
                label="Nível *"
                type="number"
                outlined
                dense
                class="rpg-input"
                :rules="[(val) => val != null || 'O nível é obrigatório']"
              />
            </div>
            <div class="col-12 col-sm-3">
              <q-input
                v-model.number="magiaLocal.escola"
                label="Escola (id) *"
                type="number"
                outlined
                dense
                class="rpg-input"
                :rules="[(val) => val != null || 'A escola é obrigatória']"
              />
            </div>
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-4">
              <q-input
                v-model="magiaLocal.alcance"
                label="Alcance"
                outlined
                dense
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model="magiaLocal.tempodeconjuracao"
                label="Tempo de conjuração"
                outlined
                dense
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model="magiaLocal.duracao"
                label="Duração"
                outlined
                dense
                class="rpg-input"
              />
            </div>
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12">
              <q-input
                v-model="magiaLocal.componentes"
                label="Componentes"
                outlined
                dense
                class="rpg-input"
              />
            </div>
            <div class="col-12">
              <q-input
                v-model="magiaLocal.descricao"
                label="Descrição"
                type="textarea"
                outlined
                autogrow
                class="rpg-input"
              />
            </div>
          </div>
        </q-form>
      </template>
    </RpgFormModal>

    <!-- Modal de Visualização -->
    <RpgConfirmModal
      v-model="modalVisualizacao.show"
      title="📖 FICHA DA MAGIA"
      :message="modalVisualizacaoMessage"
      type="info"
      confirm-text="FECHAR"
      :show-confirm="true"
      :show-cancel="false"
      @confirm="modalVisualizacao.show = false"
    />

    <!-- Loading RPG -->
    <q-inner-loading :showing="store.carregando" class="rpg-loading">
      <div class="text-gold text-weight-bold">Folheando as páginas do grimório...</div>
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
import { useMagiaStore } from 'src/stores/magiaStore';
import type { MagiaFilter } from 'src/models/filter/MagiaFilter';
import type { MagiaDTO } from 'src/models/dto/MagiaDTO';

const $q = useQuasar();
const store = useMagiaStore();

const filtroLocal = reactive<MagiaFilter>({});
const magiaLocal = reactive<Partial<MagiaDTO>>({});

const modalMagia = reactive({
  show: false,
  modo: 'criar' as 'criar' | 'editar',
});

const modalExclusao = reactive({
  show: false,
  magia: null as MagiaDTO | null,
});

const modalVisualizacao = reactive({
  show: false,
  magia: null as MagiaDTO | null,
});

const modalMagiaTitle = computed(() =>
  modalMagia.modo === 'criar' ? '✨ REGISTRAR MAGIA' : '🔮 REESCREVER MAGIA',
);

const modalExclusaoMessage = computed(
  () =>
    `Você está prestes a apagar <strong class="text-gold">${modalExclusao.magia?.nome}</strong> do grimório!<br>
   <span class="text-blight">⚠️ Esta ação é irreversível!</span>`,
);

const modalVisualizacaoMessage = computed(() => {
  if (!modalVisualizacao.magia) return '';
  const m = modalVisualizacao.magia;
  return `
    <div class="rpg-dialog-text"><strong>📜 ID:</strong> ${m.idMagia}</div>
    <div class="rpg-dialog-text"><strong>🏷️ Nome:</strong> ${m.nome}</div>
    <div class="rpg-dialog-text"><strong>✨ Nível:</strong> ${m.nivel}</div>
    <div class="rpg-dialog-text"><strong>🏫 Escola (id):</strong> ${m.escola}</div>
    <div class="rpg-dialog-text"><strong>📏 Alcance:</strong> ${m.alcance || '-'}</div>
    <div class="rpg-dialog-text"><strong>⏱️ Tempo de conjuração:</strong> ${m.tempodeconjuracao || '-'}</div>
    <div class="rpg-dialog-text"><strong>⌛ Duração:</strong> ${m.duracao || '-'}</div>
    <div class="rpg-dialog-text"><strong>🔣 Componentes:</strong> ${m.componentes || '-'}</div>
    <div class="rpg-dialog-text"><strong>📖 Descrição:</strong> ${m.descricao || '-'}</div>
  `;
});

const colunasTabelaRpg = [
  { name: 'idMagia', label: '📜 ID', field: 'idMagia', align: 'left' as const, sortable: true },
  {
    name: 'nome',
    label: '🏷️ Nome da magia',
    field: 'nome',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'nivel',
    label: '✨ Nível',
    field: 'nivel',
    align: 'center' as const,
    sortable: true,
  },
  {
    name: 'escola',
    label: '🏫 Escola (id)',
    field: 'escola',
    align: 'center' as const,
    sortable: true,
  },
  {
    name: 'alcance',
    label: '📏 Alcance',
    field: 'alcance',
    align: 'left' as const,
    sortable: true,
  },
  { name: 'acoes', label: '🔧 Ações', field: 'acoes', align: 'center' as const, sortable: false },
];

const paginacao = computed(() => ({
  page: store.pagina?.number ? store.pagina.number + 1 : 1,
  rowsPerPage: store.pagina?.size || 10,
  rowsNumber: store.pagina?.totalElements || 0,
  sortBy: 'idMagia',
  descending: false,
}));

const carregarMagias = async () => {
  try {
    await store.buscarMagias(filtroLocal, {
      page: paginacao.value.page - 1,
      size: paginacao.value.rowsPerPage,
    });
  } catch {
    mostrarNotificacao('Erro ao carregar magias', 'negative');
  }
};

const buscarMagias = async () => {
  await carregarMagias();
};

const limparFiltros = () => {
  Object.keys(filtroLocal).forEach((key) => delete (filtroLocal as any)[key]);
  carregarMagias();
};

const onRequest = async (props: { pagination: any }) => {
  const { page, rowsPerPage } = props.pagination;
  await store.buscarMagias(filtroLocal, { page: page - 1, size: rowsPerPage });
};

const abrirDialogNovaMagia = () => {
  Object.keys(magiaLocal).forEach((key) => delete (magiaLocal as any)[key]);
  modalMagia.modo = 'criar';
  modalMagia.show = true;
};

const editarMagia = (magia: MagiaDTO) => {
  Object.assign(magiaLocal, magia);
  modalMagia.modo = 'editar';
  modalMagia.show = true;
};

const visualizarMagia = async (magia: MagiaDTO) => {
  try {
    await store.carregarPorId(magia.idMagia!);
    modalVisualizacao.magia = store.magiaSelecionada;
    modalVisualizacao.show = true;
  } catch {
    mostrarNotificacao('Erro ao carregar dados da magia', 'negative');
  }
};

const salvarMagia = async () => {
  try {
    if (modalMagia.modo === 'criar') {
      await store.criarMagia(magiaLocal as MagiaDTO);
      mostrarNotificacao('✨ Magia registrada com sucesso!', 'positive');
    } else {
      await store.atualizarMagia(magiaLocal.idMagia!, magiaLocal as MagiaDTO);
      mostrarNotificacao('🔮 Magia reescrita com sucesso!', 'positive');
    }
    modalMagia.show = false;
    await carregarMagias();
  } catch {
    mostrarNotificacao(store.erro || '💀 O ritual falhou!', 'negative');
  }
};

const confirmarExclusao = (magia: MagiaDTO) => {
  modalExclusao.magia = magia;
  modalExclusao.show = true;
};

const executarExclusao = async () => {
  if (!modalExclusao.magia?.idMagia) return;
  try {
    await store.removerMagia(modalExclusao.magia.idMagia);
    mostrarNotificacao('☠️ Magia apagada do grimório!', 'positive');
    modalExclusao.show = false;
    await carregarMagias();
  } catch {
    mostrarNotificacao('💀 O feitiço de apagar falhou!', 'negative');
  }
};

const mostrarNotificacao = (mensagem: string, tipo: 'positive' | 'negative' | 'warning') => {
  $q.notify({
    message: mensagem,
    type: tipo,
    position: 'top-right',
    timeout: 4000,
  });
};

onMounted(() => {
  carregarMagias();
});
</script>
