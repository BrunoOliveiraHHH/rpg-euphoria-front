<template>
  <q-page class="q-pa-md rpg-background">
    <div class="row items-center q-mb-lg">
      <div class="col">
        <div class="rpg-title text-gold text-weight-bold q-mb-xs">ESTÁBULO & HANGAR</div>
        <div class="rpg-subtitle text-silver">Gerencie montarias e veículos do reino</div>
      </div>
      <div class="col-auto">
        <q-btn
          class="rpg-button rpg-button-primary"
          icon="add"
          label="Registrar Veículo"
          @click="abrirDialogNovoVeiculo"
        />
      </div>
    </div>

    <q-card class="q-mb-lg rpg-parchment">
      <q-card-section class="rpg-parchment-header">
        <div class="text-h6 text-black text-weight-bold">🐎 Filtros de Veículos</div>
      </q-card-section>
      <q-card-section>
        <q-form @submit="buscarVeiculos" class="q-gutter-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6 col-md-4">
              <q-input
                v-model="filtroLocal.nome"
                label="Nome do veículo"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-2">
              <q-input
                v-model.number="filtroLocal.tipo"
                label="Tipo (id)"
                type="number"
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
                v-model="filtroLocal.velocidade"
                label="Velocidade (contém)"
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
              label="Buscar veículos"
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
              🐎 Total: {{ store.pagina?.totalElements || 0 }} Veículos
            </div>
          </div>
          <div class="col-auto">
            <q-btn
              class="rpg-button rpg-button-secondary"
              icon="refresh"
              label="Atualizar estábulo"
              @click="carregarVeiculos"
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
          row-key="idVeiculo"
          binary-state-sort
          flat
          bordered
          @request="onRequest"
          class="rpg-table"
        >
          <template #body-cell-durabilidade="props">
            <q-td :props="props">
              <q-badge class="rpg-badge"> {{ props.row.durabilidade }} viagens </q-badge>
            </q-td>
          </template>

          <template #body-cell-acoes="props">
            <q-td :props="props" class="q-gutter-xs">
              <q-btn
                icon="visibility"
                class="rpg-action-btn rpg-action-info"
                dense
                size="sm"
                @click="visualizarVeiculo(props.row)"
              >
                <q-tooltip class="rpg-tooltip">Examinar</q-tooltip>
              </q-btn>
              <q-btn
                icon="edit"
                class="rpg-action-btn rpg-action-warning"
                dense
                size="sm"
                @click="editarVeiculo(props.row)"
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
              <div class="text-gold">Preparando montarias...</div>
            </q-inner-loading>
          </template>

          <template #no-data>
            <div class="full-width row flex-center text-gold q-gutter-sm">
              <q-icon size="2em" name="search_off" />
              <span>Nenhum veículo encontrado...</span>
            </div>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <RpgConfirmModal
      v-model="modalExclusao.show"
      title="REMOVER VEÍCULO"
      :message="modalExclusaoMessage"
      type="danger"
      confirm-text="REMOVER"
      cancel-text="RECUAR"
      :loading="store.carregando"
      @confirm="executarExclusao"
    />

    <RpgFormModal
      v-model="modalVeiculo.show"
      :title="modalVeiculoTitle"
      confirm-text="SALVAR VEÍCULO"
      cancel-text="CANCELAR"
      :loading="store.carregando"
      @confirm="salvarVeiculo"
    >
      <template #form>
        <q-form class="q-gutter-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <q-input
                v-model="veiculoLocal.nome"
                label="Nome do veículo *"
                outlined
                dense
                class="rpg-input"
                :rules="[(v) => !!v || 'O nome é obrigatório']"
              />
            </div>
            <div class="col-12 col-sm-3">
              <q-input
                v-model.number="veiculoLocal.tipo"
                label="Tipo (id) *"
                type="number"
                outlined
                dense
                class="rpg-input"
                :rules="[(v) => v != null || 'O tipo é obrigatório']"
              />
            </div>
            <div class="col-12 col-sm-3">
              <q-input
                v-model="veiculoLocal.velocidade"
                label="Velocidade"
                outlined
                dense
                class="rpg-input"
              />
            </div>
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-4">
              <q-input
                v-model.number="veiculoLocal.custo"
                label="Custo *"
                type="number"
                outlined
                dense
                class="rpg-input"
                :rules="[(v) => v != null || 'O custo é obrigatório']"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model.number="veiculoLocal.moeda"
                label="Moeda (id) *"
                type="number"
                outlined
                dense
                class="rpg-input"
                :rules="[(v) => v != null || 'A moeda é obrigatória']"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model.number="veiculoLocal.durabilidade"
                label="Durabilidade"
                type="number"
                outlined
                dense
                class="rpg-input"
              />
            </div>
          </div>
        </q-form>
      </template>
    </RpgFormModal>

    <RpgConfirmModal
      v-model="modalVisualizacao.show"
      title="📖 FICHA DO VEÍCULO"
      :message="modalVisualizacaoMessage"
      type="info"
      confirm-text="FECHAR"
      :show-confirm="true"
      :show-cancel="false"
      @confirm="modalVisualizacao.show = false"
    />

    <q-inner-loading :showing="store.carregando" class="rpg-loading">
      <div class="text-gold text-weight-bold">Verificando selas e rodas...</div>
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
import { useVeiculoStore } from 'src/stores/veiculoStore';
import type { VeiculoFilter } from 'src/models/filter/VeiculoFilter';
import type { VeiculoDTO } from 'src/models/dto/VeiculoDTO';

const $q = useQuasar();
const store = useVeiculoStore();

const filtroLocal = reactive<VeiculoFilter>({});
const veiculoLocal = reactive<Partial<VeiculoDTO>>({});

const modalVeiculo = reactive({ show: false, modo: 'criar' as 'criar' | 'editar' });
const modalExclusao = reactive({ show: false, veiculo: null as VeiculoDTO | null });
const modalVisualizacao = reactive({ show: false, veiculo: null as VeiculoDTO | null });

const modalVeiculoTitle = computed(() =>
  modalVeiculo.modo === 'criar' ? '🐎 REGISTRAR VEÍCULO' : '✏️ EDITAR VEÍCULO',
);

const modalExclusaoMessage = computed(
  () =>
    `Você está prestes a remover <strong class="text-gold">${modalExclusao.veiculo?.nome}</strong> do estábulo!<br>` +
    '<span class="text-blight">⚠️ Esta ação é irreversível!</span>',
);

const modalVisualizacaoMessage = computed(() => {
  if (!modalVisualizacao.veiculo) return '';
  const v = modalVisualizacao.veiculo;
  return `
    <div class="rpg-dialog-text"><strong>📜 ID:</strong> ${v.idVeiculo}</div>
    <div class="rpg-dialog-text"><strong>🏷️ Nome:</strong> ${v.nome}</div>
    <div class="rpg-dialog-text"><strong>🧬 Tipo (id):</strong> ${v.tipo}</div>
    <div class="rpg-dialog-text"><strong>💨 Velocidade:</strong> ${v.velocidade || '-'}</div>
    <div class="rpg-dialog-text"><strong>💰 Custo:</strong> ${v.custo} (moeda: ${v.moeda})</div>
    <div class="rpg-dialog-text"><strong>🛡️ Durabilidade:</strong> ${v.durabilidade || '-'}</div>
  `;
});

const colunasTabelaRpg = [
  { name: 'idVeiculo', label: '📜 ID', field: 'idVeiculo', align: 'left' as const, sortable: true },
  { name: 'nome', label: '🏷️ Nome', field: 'nome', align: 'left' as const, sortable: true },
  { name: 'tipo', label: '🧬 Tipo (id)', field: 'tipo', align: 'center' as const, sortable: true },
  {
    name: 'velocidade',
    label: '💨 Velocidade',
    field: 'velocidade',
    align: 'left' as const,
    sortable: true,
  },
  { name: 'custo', label: '💰 Custo', field: 'custo', align: 'left' as const, sortable: true },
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
  sortBy: 'idVeiculo',
  descending: false,
}));

const carregarVeiculos = async () => {
  try {
    await store.buscarVeiculos(filtroLocal, {
      page: paginacao.value.page - 1,
      size: paginacao.value.rowsPerPage,
    });
  } catch {
    mostrarNotificacao('Erro ao carregar veículos', 'negative');
  }
};

const buscarVeiculos = async () => {
  await carregarVeiculos();
};

const limparFiltros = () => {
  Object.keys(filtroLocal).forEach((k) => delete (filtroLocal as any)[k]);
  carregarVeiculos();
};

const onRequest = async (props: { pagination: any }) => {
  const { page, rowsPerPage } = props.pagination;
  await store.buscarVeiculos(filtroLocal, { page: page - 1, size: rowsPerPage });
};

const abrirDialogNovoVeiculo = () => {
  Object.keys(veiculoLocal).forEach((k) => delete (veiculoLocal as any)[k]);
  modalVeiculo.modo = 'criar';
  modalVeiculo.show = true;
};

const editarVeiculo = (v: VeiculoDTO) => {
  Object.assign(veiculoLocal, v);
  modalVeiculo.modo = 'editar';
  modalVeiculo.show = true;
};

const visualizarVeiculo = async (v: VeiculoDTO) => {
  try {
    await store.carregarPorId(v.idVeiculo!);
    modalVisualizacao.veiculo = store.veiculoSelecionado;
    modalVisualizacao.show = true;
  } catch {
    mostrarNotificacao('Erro ao carregar dados do veículo', 'negative');
  }
};

const salvarVeiculo = async () => {
  try {
    if (modalVeiculo.modo === 'criar') {
      await store.criarVeiculo(veiculoLocal as VeiculoDTO);
      mostrarNotificacao('🐎 Veículo registrado com sucesso!', 'positive');
    } else {
      await store.atualizarVeiculo(veiculoLocal.idVeiculo!, veiculoLocal as VeiculoDTO);
      mostrarNotificacao('✏️ Veículo atualizado com sucesso!', 'positive');
    }
    modalVeiculo.show = false;
    await carregarVeiculos();
  } catch {
    mostrarNotificacao(store.erro || '💀 O ritual falhou!', 'negative');
  }
};

const confirmarExclusao = (v: VeiculoDTO) => {
  modalExclusao.veiculo = v;
  modalExclusao.show = true;
};

const executarExclusao = async () => {
  if (!modalExclusao.veiculo?.idVeiculo) return;
  try {
    await store.removerVeiculo(modalExclusao.veiculo.idVeiculo);
    mostrarNotificacao('☠️ Veículo removido!', 'positive');
    modalExclusao.show = false;
    await carregarVeiculos();
  } catch {
    mostrarNotificacao('💀 A remoção falhou!', 'negative');
  }
};

const mostrarNotificacao = (mensagem: string, tipo: 'positive' | 'negative' | 'warning') => {
  $q.notify({ message: mensagem, type: tipo, position: 'top-right', timeout: 4000 });
};

onMounted(() => {
  carregarVeiculos();
});
</script>
