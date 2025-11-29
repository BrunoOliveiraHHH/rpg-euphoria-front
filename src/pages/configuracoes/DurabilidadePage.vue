<template>
  <q-page class="q-pa-md rpg-background">
    <!-- Cabeçalho -->
    <div class="row items-center q-mb-lg">
      <div class="col">
        <div class="rpg-title text-gold text-weight-bold q-mb-xs">DURABILIDADE DOS ARTEFATOS</div>
        <div class="rpg-subtitle text-silver">Quanto tempo seus itens sobrevivem às aventuras</div>
      </div>
      <div class="col-auto">
        <q-btn
          class="rpg-button rpg-button-primary"
          icon="add"
          label="Cadastrar Durabilidade"
          @click="abrirDialogNovaDurabilidade"
        />
      </div>
    </div>

    <!-- Filtros -->
    <q-card class="q-mb-lg rpg-parchment">
      <q-card-section class="rpg-parchment-header">
        <div class="text-h6 text-black text-weight-bold">🛡️ Filtros de Durabilidade</div>
      </q-card-section>
      <q-card-section>
        <q-form @submit="buscarDurabilidades" class="q-gutter-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-4">
              <q-input
                v-model.number="filtroLocal.idDurabilidade"
                label="ID"
                type="number"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-8">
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
              label="Buscar durabilidades"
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
              🛡️ Total: {{ store.pagina?.totalElements || 0 }} Durabilidades
            </div>
          </div>
          <div class="col-auto">
            <q-btn
              class="rpg-button rpg-button-secondary"
              icon="refresh"
              label="Atualizar lista"
              @click="carregarDurabilidades"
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
          row-key="idDurabilidade"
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
                @click="editarDurabilidade(props.row)"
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
              <div class="text-gold">Avaliando o desgaste dos artefatos...</div>
            </q-inner-loading>
          </template>

          <template #no-data>
            <div class="full-width row flex-center text-gold q-gutter-sm">
              <q-icon size="2em" name="search_off" />
              <span>Nenhuma durabilidade cadastrada...</span>
            </div>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <!-- Modal de Confirmação -->
    <RpgConfirmModal
      v-model="modalExclusao.show"
      title="REMOVER DURABILIDADE"
      :message="modalExclusaoMessage"
      type="danger"
      confirm-text="REMOVER"
      cancel-text="RECUAR"
      :loading="store.carregando"
      @confirm="executarExclusao"
    />

    <!-- Modal de Formulário -->
    <RpgFormModal
      v-model="modalDurabilidade.show"
      :title="modalDurabilidadeTitle"
      confirm-text="SALVAR DURABILIDADE"
      cancel-text="CANCELAR"
      :loading="store.carregando"
      @confirm="salvarDurabilidade"
    >
      <template #form>
        <q-form class="q-gutter-md">
          <q-input
            v-model="durabilidadeLocal.descricao"
            label="Descrição *"
            outlined
            dense
            class="rpg-input"
            :rules="[(v) => !!v || 'A descrição é obrigatória']"
          />
        </q-form>
      </template>
    </RpgFormModal>

    <q-inner-loading :showing="store.carregando" class="rpg-loading">
      <div class="text-gold text-weight-bold">Gravando as runas de durabilidade...</div>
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
import { useDurabilidadeStore } from 'src/stores/durabilidadeStore';
import type { DurabilidadeFilter } from 'src/models/filter/DurabilidadeFilter';
import type { DurabilidadeDTO } from 'src/models/dto/DurabilidadeDTO';

const $q = useQuasar();
const store = useDurabilidadeStore();

const filtroLocal = reactive<DurabilidadeFilter>({});
const durabilidadeLocal = reactive<Partial<DurabilidadeDTO>>({});

const modalDurabilidade = reactive({
  show: false,
  modo: 'criar' as 'criar' | 'editar',
});
const modalExclusao = reactive({
  show: false,
  durabilidade: null as DurabilidadeDTO | null,
});

const modalDurabilidadeTitle = computed(() =>
  modalDurabilidade.modo === 'criar' ? '🛡️ CADASTRAR DURABILIDADE' : '✏️ EDITAR DURABILIDADE',
);

const modalExclusaoMessage = computed(
  () =>
    `Você está prestes a remover a durabilidade <strong class="text-gold">${modalExclusao.durabilidade?.descricao}</strong>!<br>` +
    '<span class="text-blight">⚠️ Esta ação é irreversível!</span>',
);

const colunasTabelaRpg = [
  {
    name: 'idDurabilidade',
    label: '📜 ID',
    field: 'idDurabilidade',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'descricao',
    label: '📖 Descrição',
    field: 'descricao',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'acoes',
    label: '🔧 Ações',
    field: 'acoes',
    align: 'center' as const,
    sortable: false,
  },
];

const paginacao = computed(() => ({
  page: store.pagina?.number ? store.pagina.number + 1 : 1,
  rowsPerPage: store.pagina?.size || 10,
  rowsNumber: store.pagina?.totalElements || 0,
  sortBy: 'idDurabilidade',
  descending: false,
}));

const carregarDurabilidades = async () => {
  try {
    await store.buscarDurabilidades(filtroLocal, {
      page: paginacao.value.page - 1,
      size: paginacao.value.rowsPerPage,
    });
  } catch {
    mostrarNotificacao('Erro ao carregar durabilidades', 'negative');
  }
};

const buscarDurabilidades = async () => {
  await carregarDurabilidades();
};

const limparFiltros = () => {
  Object.keys(filtroLocal).forEach((k) => delete (filtroLocal as any)[k]);
  carregarDurabilidades();
};

const onRequest = async (props: { pagination: any }) => {
  const { page, rowsPerPage } = props.pagination;
  await store.buscarDurabilidades(filtroLocal, { page: page - 1, size: rowsPerPage });
};

const abrirDialogNovaDurabilidade = () => {
  Object.keys(durabilidadeLocal).forEach((k) => delete (durabilidadeLocal as any)[k]);
  modalDurabilidade.modo = 'criar';
  modalDurabilidade.show = true;
};

const editarDurabilidade = (d: DurabilidadeDTO) => {
  Object.assign(durabilidadeLocal, d);
  modalDurabilidade.modo = 'editar';
  modalDurabilidade.show = true;
};

const salvarDurabilidade = async () => {
  try {
    if (modalDurabilidade.modo === 'criar') {
      await store.criarDurabilidade(durabilidadeLocal as DurabilidadeDTO);
      mostrarNotificacao('🛡️ Durabilidade cadastrada com sucesso!', 'positive');
    } else {
      await store.atualizarDurabilidade(
        durabilidadeLocal.idDurabilidade!,
        durabilidadeLocal as DurabilidadeDTO,
      );
      mostrarNotificacao('✏️ Durabilidade atualizada com sucesso!', 'positive');
    }
    modalDurabilidade.show = false;
    await carregarDurabilidades();
  } catch {
    mostrarNotificacao(store.erro || '💀 O ritual falhou!', 'negative');
  }
};

const confirmarExclusao = (d: DurabilidadeDTO) => {
  modalExclusao.durabilidade = d;
  modalExclusao.show = true;
};

const executarExclusao = async () => {
  if (!modalExclusao.durabilidade?.idDurabilidade) return;
  try {
    await store.removerDurabilidade(modalExclusao.durabilidade.idDurabilidade);
    mostrarNotificacao('☠️ Durabilidade removida!', 'positive');
    modalExclusao.show = false;
    await carregarDurabilidades();
  } catch {
    mostrarNotificacao('💀 A remoção falhou!', 'negative');
  }
};

const mostrarNotificacao = (mensagem: string, tipo: 'positive' | 'negative' | 'warning') => {
  $q.notify({ message: mensagem, type: tipo, position: 'top-right', timeout: 4000 });
};

onMounted(() => {
  carregarDurabilidades();
});
</script>
