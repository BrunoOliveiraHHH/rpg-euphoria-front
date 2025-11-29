<template>
  <q-page class="q-pa-md rpg-background">
    <!-- Cabeçalho -->
    <div class="row items-center q-mb-lg">
      <div class="col">
        <div class="rpg-title text-gold text-weight-bold q-mb-xs">SALÃO DAS ARMADURAS</div>
        <div class="rpg-subtitle text-silver">Proteja os heróis com as melhores couraças</div>
      </div>
      <div class="col-auto">
        <q-btn
          class="rpg-button rpg-button-primary"
          icon="add"
          label="Forjar Armadura"
          @click="abrirDialogNovaArmadura"
        />
      </div>
    </div>

    <!-- Filtros -->
    <q-card class="q-mb-lg rpg-parchment">
      <q-card-section class="rpg-parchment-header">
        <div class="text-h6 text-black text-weight-bold">🛡️ Filtros das Armaduras</div>
      </q-card-section>
      <q-card-section>
        <q-form @submit="buscarArmaduras" class="q-gutter-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6 col-md-3">
              <q-input
                v-model="filtroLocal.nome"
                label="Nome da Armadura"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-3">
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
            <div class="col-12 col-sm-6 col-md-3">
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
            <div class="col-12 col-sm-6 col-md-3">
              <q-input
                v-model="filtroLocal.ca"
                label="Classe de Armadura (CA)"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-4">
              <q-input
                v-model="filtroLocal.furtv"
                label="Penalidade de furtividade"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model="filtroLocal.forca"
                label="Força mínima"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model="filtroLocal.peso"
                label="Peso"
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
                v-model.number="filtroLocal.durabilidade"
                label="Durabilidade"
                type="number"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="filtroLocal.observacao"
                label="Observações (contém)"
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
              label="Buscar no salão"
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
              🛡️ Total: {{ store.pagina?.totalElements || 0 }} Armaduras
            </div>
          </div>
          <div class="col-auto">
            <q-btn
              class="rpg-button rpg-button-secondary"
              icon="refresh"
              label="Atualizar salão"
              @click="carregarArmaduras"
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
          row-key="idArmadura"
          binary-state-sort
          flat
          bordered
          @request="onRequest"
          class="rpg-table"
        >
          <template #body-cell-ca="props">
            <q-td :props="props">
              <q-badge class="rpg-badge rpg-badge-success">
                {{ props.row.ca }}
              </q-badge>
            </q-td>
          </template>

          <template #body-cell-furtv="props">
            <q-td :props="props">
              <q-badge class="rpg-badge rpg-badge-warning">
                {{ props.row.furtv }}
              </q-badge>
            </q-td>
          </template>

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
                @click="visualizarArmadura(props.row)"
              >
                <q-tooltip class="rpg-tooltip">Examinar</q-tooltip>
              </q-btn>
              <q-btn
                icon="edit"
                class="rpg-action-btn rpg-action-warning"
                dense
                size="sm"
                @click="editarArmadura(props.row)"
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
                <q-tooltip class="rpg-tooltip">Descartar</q-tooltip>
              </q-btn>
            </q-td>
          </template>

          <template #loading>
            <q-inner-loading showing class="rpg-loading">
              <div class="text-gold">Polindo escudos e elmos...</div>
            </q-inner-loading>
          </template>

          <template #no-data>
            <div class="full-width row flex-center text-gold q-gutter-sm">
              <q-icon size="2em" name="search_off" />
              <span>Nenhuma armadura encontrada...</span>
            </div>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <!-- Modal de Confirmação de Exclusão -->
    <RpgConfirmModal
      v-model="modalExclusao.show"
      title="DESCARTAR ARMADURA"
      :message="modalExclusaoMessage"
      type="danger"
      confirm-text="DESCARTAR"
      cancel-text="RECUAR"
      :loading="store.carregando"
      @confirm="executarExclusao"
    />

    <!-- Modal de Armadura -->
    <RpgFormModal
      v-model="modalArmadura.show"
      :title="modalArmaduraTitle"
      confirm-text="SALVAR ARMADURA"
      cancel-text="CANCELAR"
      :loading="store.carregando"
      @confirm="salvarArmadura"
    >
      <template #form>
        <q-form class="q-gutter-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <q-input
                v-model="armaduraLocal.nome"
                label="Nome da armadura *"
                outlined
                dense
                class="rpg-input"
                :rules="[(val) => !!val || 'O nome é obrigatório']"
              />
            </div>
            <div class="col-12 col-sm-3">
              <q-input
                v-model="armaduraLocal.ca"
                label="Classe de Armadura (CA) *"
                outlined
                dense
                class="rpg-input"
                :rules="[(val) => !!val || 'A CA é obrigatória']"
              />
            </div>
            <div class="col-12 col-sm-3">
              <q-input
                v-model="armaduraLocal.forca"
                label="Força mínima"
                outlined
                dense
                class="rpg-input"
              />
            </div>
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-4">
              <q-input
                v-model.number="armaduraLocal.custo"
                label="Custo *"
                type="number"
                outlined
                dense
                class="rpg-input"
                :rules="[(val) => val != null || 'O custo é obrigatório']"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model.number="armaduraLocal.moeda"
                label="Moeda (id) *"
                type="number"
                outlined
                dense
                class="rpg-input"
                :rules="[(val) => val != null || 'A moeda é obrigatória']"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input v-model="armaduraLocal.peso" label="Peso" outlined dense class="rpg-input" />
            </div>
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-4">
              <q-input
                v-model="armaduraLocal.furtv"
                label="Penalidade de furtividade"
                outlined
                dense
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model.number="armaduraLocal.durabilidade"
                label="Durabilidade"
                type="number"
                outlined
                dense
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model="armaduraLocal.observacao"
                label="Observações"
                outlined
                dense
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
      title="📖 FICHA DA ARMADURA"
      :message="modalVisualizacaoMessage"
      type="info"
      confirm-text="FECHAR"
      :show-confirm="true"
      :show-cancel="false"
      @confirm="modalVisualizacao.show = false"
    />

    <!-- Loading RPG -->
    <q-inner-loading :showing="store.carregando" class="rpg-loading">
      <div class="text-gold text-weight-bold">Revistando os armários do salão...</div>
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
import { useArmaduraStore } from 'src/stores/armaduraStore';
import type { ArmaduraFilter } from 'src/models/filter/ArmaduraFilter';
import type { ArmaduraDTO } from 'src/models/dto/ArmaduraDTO';

const $q = useQuasar();
const store = useArmaduraStore();

const filtroLocal = reactive<ArmaduraFilter>({});
const armaduraLocal = reactive<Partial<ArmaduraDTO>>({});

const modalArmadura = reactive({
  show: false,
  modo: 'criar' as 'criar' | 'editar',
});

const modalExclusao = reactive({
  show: false,
  armadura: null as ArmaduraDTO | null,
});

const modalVisualizacao = reactive({
  show: false,
  armadura: null as ArmaduraDTO | null,
});

const modalArmaduraTitle = computed(() =>
  modalArmadura.modo === 'criar' ? '🛡️ FORJAR ARMADURA' : '🔧 REFINAR ARMADURA',
);

const modalExclusaoMessage = computed(
  () =>
    `Você está prestes a descartar <strong class="text-gold">${modalExclusao.armadura?.nome}</strong>!<br>
   <span class="text-blight">⚠️ Esta ação é irreversível!</span>`,
);

const modalVisualizacaoMessage = computed(() => {
  if (!modalVisualizacao.armadura) return '';
  const a = modalVisualizacao.armadura;
  return `
    <div class="rpg-dialog-text"><strong>📜 ID:</strong> ${a.idArmadura}</div>
    <div class="rpg-dialog-text"><strong>🏷️ Nome:</strong> ${a.nome}</div>
    <div class="rpg-dialog-text"><strong>🛡️ CA:</strong> ${a.ca}</div>
    <div class="rpg-dialog-text"><strong>💪 Força mínima:</strong> ${a.forca || '-'}</div>
    <div class="rpg-dialog-text"><strong>🤫 Furtividade:</strong> ${a.furtv || '-'}</div>
    <div class="rpg-dialog-text"><strong>💰 Custo:</strong> ${a.custo} (moeda: ${a.moeda})</div>
    <div class="rpg-dialog-text"><strong>⚖️ Peso:</strong> ${a.peso || '-'}</div>
    <div class="rpg-dialog-text"><strong>🛡️ Durabilidade:</strong> ${a.durabilidade || '-'}</div>
    <div class="rpg-dialog-text"><strong>📝 Observações:</strong> ${a.observacao || '-'}</div>
  `;
});

const colunasTabelaRpg = [
  {
    name: 'idArmadura',
    label: '📜 ID',
    field: 'idArmadura',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'nome',
    label: '🏷️ Nome da armadura',
    field: 'nome',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'ca',
    label: '🛡️ CA',
    field: 'ca',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'forca',
    label: '💪 Força mín.',
    field: 'forca',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'furtv',
    label: '🤫 Furtividade',
    field: 'furtv',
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

const paginacao = computed(() => ({
  page: store.pagina?.number ? store.pagina.number + 1 : 1,
  rowsPerPage: store.pagina?.size || 10,
  rowsNumber: store.pagina?.totalElements || 0,
  sortBy: 'idArmadura',
  descending: false,
}));

const carregarArmaduras = async () => {
  try {
    await store.buscarArmaduras(filtroLocal, {
      page: paginacao.value.page - 1,
      size: paginacao.value.rowsPerPage,
    });
  } catch {
    mostrarNotificacao('Erro ao carregar armaduras', 'negative');
  }
};

const buscarArmaduras = async () => {
  await carregarArmaduras();
};

const limparFiltros = () => {
  Object.keys(filtroLocal).forEach((key) => delete (filtroLocal as any)[key]);
  carregarArmaduras();
};

const onRequest = async (props: { pagination: any }) => {
  const { page, rowsPerPage } = props.pagination;
  await store.buscarArmaduras(filtroLocal, { page: page - 1, size: rowsPerPage });
};

const abrirDialogNovaArmadura = () => {
  Object.keys(armaduraLocal).forEach((key) => delete (armaduraLocal as any)[key]);
  modalArmadura.modo = 'criar';
  modalArmadura.show = true;
};

const editarArmadura = (armadura: ArmaduraDTO) => {
  Object.assign(armaduraLocal, armadura);
  modalArmadura.modo = 'editar';
  modalArmadura.show = true;
};

const visualizarArmadura = async (armadura: ArmaduraDTO) => {
  try {
    await store.carregarPorId(armadura.idArmadura!);
    modalVisualizacao.armadura = store.armaduraSelecionada;
    modalVisualizacao.show = true;
  } catch {
    mostrarNotificacao('Erro ao carregar dados da armadura', 'negative');
  }
};

const salvarArmadura = async () => {
  try {
    if (modalArmadura.modo === 'criar') {
      await store.criarArmadura(armaduraLocal as ArmaduraDTO);
      mostrarNotificacao('🛡️ Armadura forjada com sucesso!', 'positive');
    } else {
      await store.atualizarArmadura(armaduraLocal.idArmadura!, armaduraLocal as ArmaduraDTO);
      mostrarNotificacao('🔧 Armadura refinada com sucesso!', 'positive');
    }
    modalArmadura.show = false;
    await carregarArmaduras();
  } catch {
    mostrarNotificacao(store.erro || '💀 O ritual falhou!', 'negative');
  }
};

const confirmarExclusao = (armadura: ArmaduraDTO) => {
  modalExclusao.armadura = armadura;
  modalExclusao.show = true;
};

const executarExclusao = async () => {
  if (!modalExclusao.armadura?.idArmadura) return;
  try {
    await store.removerArmadura(modalExclusao.armadura.idArmadura);
    mostrarNotificacao('☠️ Armadura descartada!', 'positive');
    modalExclusao.show = false;
    await carregarArmaduras();
  } catch {
    mostrarNotificacao('💀 O descarte falhou!', 'negative');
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
  carregarArmaduras();
});
</script>
