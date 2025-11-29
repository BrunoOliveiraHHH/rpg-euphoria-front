<template>
  <q-page class="q-pa-md rpg-background">
    <!-- Cabeçalho Estilo RPG -->
    <div class="row items-center q-mb-lg">
      <div class="col">
        <div class="rpg-title text-gold text-weight-bold q-mb-xs">ARMEIRO DO REINO</div>
        <div class="rpg-subtitle text-silver">Forje e catalogue o arsenal lendário</div>
      </div>
      <div class="col-auto">
        <q-btn
          class="rpg-button rpg-button-primary"
          icon="add"
          label="Forjar Arma"
          @click="abrirDialogNovaArma"
        />
      </div>
    </div>

    <!-- Filtros Estilo Pergaminho -->
    <q-card class="q-mb-lg rpg-parchment">
      <q-card-section class="rpg-parchment-header">
        <div class="text-h6 text-black text-weight-bold">⚗️ Filtros do Arsenal</div>
      </q-card-section>
      <q-card-section>
        <q-form @submit="buscarArmas" class="q-gutter-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6 col-md-3">
              <q-input
                v-model="filtroLocal.nome"
                label="Nome da Arma"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-3">
              <q-input
                v-model.number="filtroLocal.custo"
                label="Custo (peças)"
                type="number"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-3">
              <q-input
                v-model.number="filtroLocal.moeda"
                label="Tipo de moeda (id)"
                type="number"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-3">
              <q-input
                v-model="filtroLocal.dano"
                label="Dano"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6 col-md-4">
              <q-input
                v-model="filtroLocal.tipoDeDano"
                label="Tipo de dano"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-4">
              <q-input
                v-model="filtroLocal.peso"
                label="Peso"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-4">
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
            <div class="col-12 col-md-6">
              <q-input
                v-model="filtroLocal.propriedade"
                label="Propriedades (contém)"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-md-6">
              <q-input
                v-model="filtroLocal.efeitos"
                label="Efeitos (contém)"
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
              label="Buscar no arsenal"
              :loading="store.carregando"
            />
          </div>
        </q-form>
      </q-card-section>
    </q-card>

    <!-- Tabela Estilo Tábua de Madeira -->
    <q-card class="rpg-wooden-table">
      <q-card-section class="rpg-table-header">
        <div class="row items-center">
          <div class="col">
            <div class="text-h6 text-gold">
              ⚔️ Total: {{ store.pagina?.totalElements || 0 }} Armas
            </div>
          </div>
          <div class="col-auto">
            <q-btn
              class="rpg-button rpg-button-secondary"
              icon="refresh"
              label="Atualizar arsenal"
              @click="carregarArmas"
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
          row-key="idArma"
          binary-state-sort
          flat
          bordered
          @request="onRequest"
          class="rpg-table"
        >
          <template #body-cell-dano="props">
            <q-td :props="props">
              <q-badge class="rpg-badge rpg-badge-success">
                {{ props.row.dano }}
              </q-badge>
            </q-td>
          </template>

          <template #body-cell-tipoDeDano="props">
            <q-td :props="props">
              <q-badge class="rpg-badge rpg-badge-warning">
                {{ props.row.tipoDeDano }}
              </q-badge>
            </q-td>
          </template>

          <template #body-cell-durabilidade="props">
            <q-td :props="props">
              <q-badge class="rpg-badge" :label="props.row.durabilidade + ' usos'" />
            </q-td>
          </template>

          <template #body-cell-acoes="props">
            <q-td :props="props" class="q-gutter-xs">
              <q-btn
                icon="visibility"
                class="rpg-action-btn rpg-action-info"
                dense
                size="sm"
                @click="visualizarArma(props.row)"
              >
                <q-tooltip class="rpg-tooltip">Examinar</q-tooltip>
              </q-btn>
              <q-btn
                icon="edit"
                class="rpg-action-btn rpg-action-warning"
                dense
                size="sm"
                @click="editarArma(props.row)"
              >
                <q-tooltip class="rpg-tooltip">Refinar</q-tooltip>
              </q-btn>
              <q-btn
                icon="delete"
                class="rpg-action-btn rpg-action-danger"
                dense
                size="sm"
                @click="confirmarExclusao(props.row)"
              >
                <q-tooltip class="rpg-tooltip">Sucatear</q-tooltip>
              </q-btn>
            </q-td>
          </template>

          <template #loading>
            <q-inner-loading showing class="rpg-loading">
              <div class="text-gold">Consultando os ferreiros anciãos...</div>
            </q-inner-loading>
          </template>

          <template #no-data>
            <div class="full-width row flex-center text-gold q-gutter-sm">
              <q-icon size="2em" name="search_off" />
              <span>Nenhuma arma encontrada no arsenal...</span>
            </div>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <!-- Modal de Confirmação de Exclusão -->
    <RpgConfirmModal
      v-model="modalExclusao.show"
      title="SUCATEAR ARMA"
      :message="modalExclusaoMessage"
      type="danger"
      confirm-text="SUCATEAR"
      cancel-text="RECUAR"
      :loading="store.carregando"
      @confirm="executarExclusao"
    />

    <!-- Modal de Arma -->
    <RpgFormModal
      v-model="modalArma.show"
      :title="modalArmaTitle"
      confirm-text="SALVAR ARMA"
      cancel-text="CANCELAR"
      :loading="store.carregando"
      @confirm="salvarArma"
    >
      <template #form>
        <q-form class="q-gutter-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <q-input
                v-model="armaLocal.nome"
                label="Nome da arma *"
                outlined
                dense
                class="rpg-input"
                :rules="[(val) => !!val || 'O nome é obrigatório']"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="armaLocal.dano"
                label="Dano *"
                outlined
                dense
                class="rpg-input"
                :rules="[(val) => !!val || 'O dano é obrigatório']"
              />
            </div>
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <q-input
                v-model="armaLocal.tipoDeDano"
                label="Tipo de dano *"
                outlined
                dense
                class="rpg-input"
                :rules="[(val) => !!val || 'O tipo de dano é obrigatório']"
              />
            </div>
            <div class="col-12 col-sm-3">
              <q-input
                v-model.number="armaLocal.custo"
                label="Custo *"
                type="number"
                outlined
                dense
                class="rpg-input"
                :rules="[(val) => val != null || 'O custo é obrigatório']"
              />
            </div>
            <div class="col-12 col-sm-3">
              <q-input
                v-model.number="armaLocal.moeda"
                label="Moeda (id) *"
                type="number"
                outlined
                dense
                class="rpg-input"
                :rules="[(val) => val != null || 'A moeda é obrigatória']"
              />
            </div>
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-4">
              <q-input v-model="armaLocal.peso" label="Peso" outlined dense class="rpg-input" />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model.number="armaLocal.durabilidade"
                label="Durabilidade"
                type="number"
                outlined
                dense
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model="armaLocal.propriedade"
                label="Propriedades"
                outlined
                dense
                class="rpg-input"
              />
            </div>
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12">
              <q-input
                v-model="armaLocal.efeitos"
                label="Efeitos"
                type="textarea"
                outlined
                autogrow
                class="rpg-input"
              />
            </div>
            <div class="col-12">
              <q-input
                v-model="armaLocal.observacao"
                label="Observações"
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
      title="📖 FICHA DA ARMA"
      :message="modalVisualizacaoMessage"
      type="info"
      confirm-text="FECHAR"
      :show-confirm="true"
      :show-cancel="false"
      @confirm="modalVisualizacao.show = false"
    />

    <!-- Loading RPG -->
    <q-inner-loading :showing="store.carregando" class="rpg-loading">
      <div class="text-gold text-weight-bold">Consultando os tomos do arsenal...</div>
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
import type { ArmaFilter } from 'src/models/filter/ArmaFilter';
import type { ArmaDTO } from 'src/models/dto/ArmaDTO';
import { useArmaStore } from 'src/stores/armaStore';

const $q = useQuasar();
const store = useArmaStore();

// Estados reativos
const filtroLocal = reactive<ArmaFilter>({});
const armaLocal = reactive<Partial<ArmaDTO>>({});

// Estados dos modais
const modalArma = reactive({
  show: false,
  modo: 'criar' as 'criar' | 'editar',
});

const modalExclusao = reactive({
  show: false,
  arma: null as ArmaDTO | null,
});

const modalVisualizacao = reactive({
  show: false,
  arma: null as ArmaDTO | null,
});

// Computed
const modalArmaTitle = computed(() =>
  modalArma.modo === 'criar' ? '🛠️ FORJAR ARMA' : '🔧 REFINAR ARMA',
);

const modalExclusaoMessage = computed(
  () =>
    `Você está prestes a sucatear <strong class="text-gold">${modalExclusao.arma?.nome}</strong> do arsenal!<br>
   <span class="text-blight">⚠️ Esta ação é irreversível!</span>`,
);

const modalVisualizacaoMessage = computed(() => {
  if (!modalVisualizacao.arma) return '';
  const arma = modalVisualizacao.arma;
  return `
    <div class="rpg-dialog-text"><strong>📜 ID:</strong> ${arma.idArma}</div>
    <div class="rpg-dialog-text"><strong>🏷️ Nome:</strong> ${arma.nome}</div>
    <div class="rpg-dialog-text"><strong>⚔️ Dano:</strong> ${arma.dano}</div>
    <div class="rpg-dialog-text"><strong>💥 Tipo de dano:</strong> ${arma.tipoDeDano}</div>
    <div class="rpg-dialog-text"><strong>💰 Custo:</strong> ${arma.custo} (moeda: ${arma.moeda})</div>
    <div class="rpg-dialog-text"><strong>⚖️ Peso:</strong> ${arma.peso || '-'}</div>
    <div class="rpg-dialog-text"><strong>🛡️ Durabilidade:</strong> ${arma.durabilidade || '-'}</div>
    <div class="rpg-dialog-text"><strong>📜 Propriedades:</strong> ${arma.propriedade || '-'}</div>
    <div class="rpg-dialog-text"><strong>✨ Efeitos:</strong> ${arma.efeitos || '-'}</div>
    <div class="rpg-dialog-text"><strong>📝 Observações:</strong> ${arma.observacao || '-'}</div>
  `;
});

// Colunas da tabela
const colunasTabelaRpg = [
  { name: 'idArma', label: '📜 ID', field: 'idArma', align: 'left' as const, sortable: true },
  {
    name: 'nome',
    label: '🏷️ Nome da arma',
    field: 'nome',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'dano',
    label: '⚔️ Dano',
    field: 'dano',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'tipoDeDano',
    label: '💥 Tipo de dano',
    field: 'tipoDeDano',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'custo',
    label: '💰 Custo',
    field: 'custo',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'durabilidade',
    label: '🛡️ Durabilidade',
    field: 'durabilidade',
    align: 'center' as const,
    sortable: true,
  },
  { name: 'acoes', label: '🔧 Ações', field: 'acoes', align: 'center' as const, sortable: false },
];

// Paginação
const paginacao = computed(() => ({
  page: store.pagina?.number ? store.pagina.number + 1 : 1,
  rowsPerPage: store.pagina?.size || 10,
  rowsNumber: store.pagina?.totalElements || 0,
  sortBy: 'idArma',
  descending: false,
}));

// Métodos principais
const carregarArmas = async () => {
  try {
    await store.buscarArmas(filtroLocal, {
      page: paginacao.value.page - 1,
      size: paginacao.value.rowsPerPage,
    });
  } catch {
    mostrarNotificacao('Erro ao carregar armas', 'negative');
  }
};

const buscarArmas = async () => {
  await carregarArmas();
};

const limparFiltros = () => {
  Object.keys(filtroLocal).forEach((key) => delete (filtroLocal as any)[key]);
  carregarArmas();
};

const onRequest = async (props: { pagination: any }) => {
  const { page, rowsPerPage } = props.pagination;
  await store.buscarArmas(filtroLocal, { page: page - 1, size: rowsPerPage });
};

const abrirDialogNovaArma = () => {
  Object.keys(armaLocal).forEach((key) => delete (armaLocal as any)[key]);
  modalArma.modo = 'criar';
  modalArma.show = true;
};

const editarArma = (arma: ArmaDTO) => {
  Object.assign(armaLocal, arma);
  modalArma.modo = 'editar';
  modalArma.show = true;
};

const visualizarArma = async (arma: ArmaDTO) => {
  try {
    await store.carregarPorId(arma.idArma!);
    modalVisualizacao.arma = store.armaSelecionada;
    modalVisualizacao.show = true;
  } catch {
    mostrarNotificacao('Erro ao carregar dados da arma', 'negative');
  }
};

const salvarArma = async () => {
  try {
    if (modalArma.modo === 'criar') {
      await store.criarArma(armaLocal as ArmaDTO);
      mostrarNotificacao('🛠️ Arma forjada com sucesso!', 'positive');
    } else {
      await store.atualizarArma(armaLocal.idArma!, armaLocal as ArmaDTO);
      mostrarNotificacao('🔧 Arma refinada com sucesso!', 'positive');
    }
    modalArma.show = false;
    await carregarArmas();
  } catch {
    mostrarNotificacao(store.erro || '💀 O ritual falhou!', 'negative');
  }
};

const confirmarExclusao = (arma: ArmaDTO) => {
  modalExclusao.arma = arma;
  modalExclusao.show = true;
};

const executarExclusao = async () => {
  if (!modalExclusao.arma?.idArma) return;
  try {
    await store.removerArma(modalExclusao.arma.idArma);
    mostrarNotificacao('☠️ Arma sucateada com sucesso!', 'positive');
    modalExclusao.show = false;
    await carregarArmas();
  } catch {
    mostrarNotificacao('💀 O sucateamento falhou!', 'negative');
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

// Ciclo de vida
onMounted(() => {
  carregarArmas();
});
</script>
