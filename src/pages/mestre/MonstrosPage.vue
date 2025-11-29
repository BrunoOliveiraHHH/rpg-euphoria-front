<template>
  <q-page class="q-pa-md rpg-background">
    <!-- Cabeçalho -->
    <div class="row items-center q-mb-lg">
      <div class="col">
        <div class="rpg-title text-gold text-weight-bold q-mb-xs">BESTIÁRIO DO REINO</div>
        <div class="rpg-subtitle text-silver">Registre criaturas e pesadelos lendários</div>
      </div>
      <div class="col-auto">
        <q-btn
          class="rpg-button rpg-button-primary"
          icon="add"
          label="Registrar Monstro"
          @click="abrirDialogNovoMonstro"
        />
      </div>
    </div>

    <!-- Filtros -->
    <q-card class="q-mb-lg rpg-parchment">
      <q-card-section class="rpg-parchment-header">
        <div class="text-h6 text-black text-weight-bold">👹 Filtros do Bestiário</div>
      </q-card-section>
      <q-card-section>
        <q-form @submit="buscarMonstros" class="q-gutter-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6 col-md-4">
              <q-input
                v-model="filtroLocal.nome"
                label="Nome do monstro"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-2">
              <q-input
                v-model="filtroLocal.tamanho"
                label="Tamanho"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-3">
              <q-input
                v-model="filtroLocal.tendencia"
                label="Tendência"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-3">
              <q-input
                v-model="filtroLocal.nd"
                label="ND (nível de desafio)"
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
                v-model="filtroLocal.ca"
                label="Classe de Armadura (CA)"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="filtroLocal.hp"
                label="Pontos de Vida (HP)"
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
              label="Buscar no bestiário"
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
              🐉 Total: {{ store.pagina?.totalElements || 0 }} Monstros
            </div>
          </div>
          <div class="col-auto">
            <q-btn
              class="rpg-button rpg-button-secondary"
              icon="refresh"
              label="Atualizar bestiário"
              @click="carregarMonstros"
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
          row-key="idMonstro"
          binary-state-sort
          flat
          bordered
          @request="onRequest"
          class="rpg-table"
        >
          <template #body-cell-nd="props">
            <q-td :props="props">
              <q-badge class="rpg-badge rpg-badge-success"> ND {{ props.row.nd }} </q-badge>
            </q-td>
          </template>

          <template #body-cell-tipo="props">
            <q-td :props="props">
              <q-badge class="rpg-badge rpg-badge-warning"> Tipo #{{ props.row.tipo }} </q-badge>
            </q-td>
          </template>

          <template #body-cell-acoes="props">
            <q-td :props="props" class="q-gutter-xs">
              <q-btn
                icon="visibility"
                class="rpg-action-btn rpg-action-info"
                dense
                size="sm"
                @click="visualizarMonstro(props.row)"
              >
                <q-tooltip class="rpg-tooltip">Examinar</q-tooltip>
              </q-btn>
              <q-btn
                icon="edit"
                class="rpg-action-btn rpg-action-warning"
                dense
                size="sm"
                @click="editarMonstro(props.row)"
              >
                <q-tooltip class="rpg-tooltip">Revisar ficha</q-tooltip>
              </q-btn>
              <q-btn
                icon="delete"
                class="rpg-action-btn rpg-action-danger"
                dense
                size="sm"
                @click="confirmarExclusao(props.row)"
              >
                <q-tooltip class="rpg-tooltip">Remover do bestiário</q-tooltip>
              </q-btn>
            </q-td>
          </template>

          <template #loading>
            <q-inner-loading showing class="rpg-loading">
              <div class="text-gold">Consultando os caçadores de monstros...</div>
            </q-inner-loading>
          </template>

          <template #no-data>
            <div class="full-width row flex-center text-gold q-gutter-sm">
              <q-icon size="2em" name="search_off" />
              <span>Nenhum monstro encontrado...</span>
            </div>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <!-- Modal de Confirmação de Exclusão -->
    <RpgConfirmModal
      v-model="modalExclusao.show"
      title="REMOVER MONSTRO"
      :message="modalExclusaoMessage"
      type="danger"
      confirm-text="REMOVER"
      cancel-text="RECUAR"
      :loading="store.carregando"
      @confirm="executarExclusao"
    />

    <!-- Modal de Monstro -->
    <RpgFormModal
      v-model="modalMonstro.show"
      :title="modalMonstroTitle"
      confirm-text="SALVAR MONSTRO"
      cancel-text="CANCELAR"
      :loading="store.carregando"
      @confirm="salvarMonstro"
    >
      <template #form>
        <q-form class="q-gutter-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <q-input
                v-model="monstroLocal.nome"
                label="Nome do monstro *"
                outlined
                dense
                class="rpg-input"
                :rules="[(val) => !!val || 'O nome é obrigatório']"
              />
            </div>
            <div class="col-12 col-sm-3">
              <q-input
                v-model.number="monstroLocal.tipo"
                label="Tipo (id)"
                type="number"
                outlined
                dense
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-3">
              <q-input
                v-model="monstroLocal.tamanho"
                label="Tamanho"
                outlined
                dense
                class="rpg-input"
              />
            </div>
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-4">
              <q-input
                v-model="monstroLocal.tendencia"
                label="Tendência"
                outlined
                dense
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model="monstroLocal.ca"
                label="Classe de Armadura (CA)"
                outlined
                dense
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model="monstroLocal.hp"
                label="Pontos de Vida (HP)"
                outlined
                dense
                class="rpg-input"
              />
            </div>
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-4">
              <q-input
                v-model="monstroLocal.deslocT"
                label="Deslocamento terrestre"
                outlined
                dense
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model="monstroLocal.deslocV"
                label="Deslocamento de voo"
                outlined
                dense
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model="monstroLocal.deslocN"
                label="Deslocamento na água"
                outlined
                dense
                class="rpg-input"
              />
            </div>
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-2">
              <q-input v-model="monstroLocal.stre" label="FOR" outlined dense class="rpg-input" />
            </div>
            <div class="col-12 col-sm-2">
              <q-input v-model="monstroLocal.dex" label="DES" outlined dense class="rpg-input" />
            </div>
            <div class="col-12 col-sm-2">
              <q-input v-model="monstroLocal.con" label="CON" outlined dense class="rpg-input" />
            </div>
            <div class="col-12 col-sm-2">
              <q-input v-model="monstroLocal.inte" label="INT" outlined dense class="rpg-input" />
            </div>
            <div class="col-12 col-sm-2">
              <q-input v-model="monstroLocal.wis" label="SAB" outlined dense class="rpg-input" />
            </div>
            <div class="col-12 col-sm-2">
              <q-input v-model="monstroLocal.cha" label="CAR" outlined dense class="rpg-input" />
            </div>
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-4">
              <q-input
                v-model="monstroLocal.nd"
                label="ND (nível de desafio)"
                outlined
                dense
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model="monstroLocal.bp"
                label="Bônus de proficiência"
                outlined
                dense
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-4">
              <q-input
                v-model="monstroLocal.pericias"
                label="Perícias"
                outlined
                dense
                class="rpg-input"
              />
            </div>
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12">
              <q-input
                v-model="monstroLocal.tracos"
                label="Traços"
                type="textarea"
                outlined
                autogrow
                class="rpg-input"
              />
            </div>
            <div class="col-12">
              <q-input
                v-model="monstroLocal.caracteristicas"
                label="Características"
                type="textarea"
                outlined
                autogrow
                class="rpg-input"
              />
            </div>
            <div class="col-12">
              <q-input
                v-model="monstroLocal.acoes"
                label="Ações"
                type="textarea"
                outlined
                autogrow
                class="rpg-input"
              />
            </div>
            <div class="col-12">
              <q-input
                v-model="monstroLocal.acoeslendarias"
                label="Ações lendárias"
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
      title="📖 FICHA DO MONSTRO"
      :message="modalVisualizacaoMessage"
      type="info"
      confirm-text="FECHAR"
      :show-confirm="true"
      :show-cancel="false"
      @confirm="modalVisualizacao.show = false"
    />

    <!-- Loading RPG -->
    <q-inner-loading :showing="store.carregando" class="rpg-loading">
      <div class="text-gold text-weight-bold">Folheando as páginas do bestiário...</div>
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
import { useMonstroStore } from 'src/stores/monstroStore';
import type { MonstroFilter } from 'src/models/filter/MonstroFilter';
import type { MonstroDTO } from 'src/models/dto/MonstroDTO';

const $q = useQuasar();
const store = useMonstroStore();

const filtroLocal = reactive<MonstroFilter>({});
const monstroLocal = reactive<Partial<MonstroDTO>>({});

const modalMonstro = reactive({
  show: false,
  modo: 'criar' as 'criar' | 'editar',
});

const modalExclusao = reactive({
  show: false,
  monstro: null as MonstroDTO | null,
});

const modalVisualizacao = reactive({
  show: false,
  monstro: null as MonstroDTO | null,
});

const modalMonstroTitle = computed(() =>
  modalMonstro.modo === 'criar' ? '👹 REGISTRAR MONSTRO' : '📝 REVISAR FICHA DO MONSTRO',
);

const modalExclusaoMessage = computed(
  () =>
    `Você está prestes a remover <strong class="text-gold">${modalExclusao.monstro?.nome}</strong> do bestiário!<br>
   <span class="text-blight">⚠️ Esta ação é irreversível!</span>`,
);

const modalVisualizacaoMessage = computed(() => {
  if (!modalVisualizacao.monstro) return '';
  const m = modalVisualizacao.monstro;
  return `
    <div class="rpg-dialog-text"><strong>📜 ID:</strong> ${m.idMonstro}</div>
    <div class="rpg-dialog-text"><strong>🏷️ Nome:</strong> ${m.nome}</div>
    <div class="rpg-dialog-text"><strong>🧬 Tipo (id):</strong> ${m.tipo}</div>
    <div class="rpg-dialog-text"><strong>📏 Tamanho:</strong> ${m.tamanho || '-'}</div>
    <div class="rpg-dialog-text"><strong>⚖️ Tendência:</strong> ${m.tendencia || '-'}</div>
    <div class="rpg-dialog-text"><strong>🛡️ CA:</strong> ${m.ca || '-'}</div>
    <div class="rpg-dialog-text"><strong>❤️ HP:</strong> ${m.hp || '-'}</div>
    <div class="rpg-dialog-text"><strong>✨ ND:</strong> ${m.nd || '-'}</div>
    <div class="rpg-dialog-text"><strong>🎯 BP:</strong> ${m.bp || '-'}</div>
    <div class="rpg-dialog-text"><strong>📜 Traços:</strong> ${m.tracos || '-'}</div>
    <div class="rpg-dialog-text"><strong>🎭 Características:</strong> ${m.caracteristicas || '-'}</div>
    <div class="rpg-dialog-text"><strong>⚔️ Ações:</strong> ${m.acoes || '-'}</div>
    <div class="rpg-dialog-text"><strong>🌩️ Ações lendárias:</strong> ${m.acoeslendarias || '-'}</div>
  `;
});

const colunasTabelaRpg = [
  { name: 'idMonstro', label: '📜 ID', field: 'idMonstro', align: 'left' as const, sortable: true },
  {
    name: 'nome',
    label: '🏷️ Nome do monstro',
    field: 'nome',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'tipo',
    label: '🧬 Tipo (id)',
    field: 'tipo',
    align: 'center' as const,
    sortable: true,
  },
  {
    name: 'tamanho',
    label: '📏 Tamanho',
    field: 'tamanho',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'tendencia',
    label: '⚖️ Tendência',
    field: 'tendencia',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'nd',
    label: '✨ ND',
    field: 'nd',
    align: 'center' as const,
    sortable: true,
  },
  { name: 'acoes', label: '🔧 Ações', field: 'acoes', align: 'center' as const, sortable: false },
];

const paginacao = computed(() => ({
  page: store.pagina?.number ? store.pagina.number + 1 : 1,
  rowsPerPage: store.pagina?.size || 10,
  rowsNumber: store.pagina?.totalElements || 0,
  sortBy: 'idMonstro',
  descending: false,
}));

const carregarMonstros = async () => {
  try {
    await store.buscarMonstros(filtroLocal, {
      page: paginacao.value.page - 1,
      size: paginacao.value.rowsPerPage,
    });
  } catch {
    mostrarNotificacao('Erro ao carregar monstros', 'negative');
  }
};

const buscarMonstros = async () => {
  await carregarMonstros();
};

const limparFiltros = () => {
  Object.keys(filtroLocal).forEach((key) => delete (filtroLocal as any)[key]);
  carregarMonstros();
};

const onRequest = async (props: { pagination: any }) => {
  const { page, rowsPerPage } = props.pagination;
  await store.buscarMonstros(filtroLocal, { page: page - 1, size: rowsPerPage });
};

const abrirDialogNovoMonstro = () => {
  Object.keys(monstroLocal).forEach((key) => delete (monstroLocal as any)[key]);
  modalMonstro.modo = 'criar';
  modalMonstro.show = true;
};

const editarMonstro = (monstro: MonstroDTO) => {
  Object.assign(monstroLocal, monstro);
  modalMonstro.modo = 'editar';
  modalMonstro.show = true;
};

const visualizarMonstro = async (monstro: MonstroDTO) => {
  try {
    await store.carregarPorId(monstro.idMonstro!);
    modalVisualizacao.monstro = store.monstroSelecionado;
    modalVisualizacao.show = true;
  } catch {
    mostrarNotificacao('Erro ao carregar dados do monstro', 'negative');
  }
};

const salvarMonstro = async () => {
  try {
    if (modalMonstro.modo === 'criar') {
      await store.criarMonstro(monstroLocal as MonstroDTO);
      mostrarNotificacao('👹 Monstro registrado com sucesso!', 'positive');
    } else {
      await store.atualizarMonstro(monstroLocal.idMonstro!, monstroLocal as MonstroDTO);
      mostrarNotificacao('📝 Ficha do monstro atualizada!', 'positive');
    }
    modalMonstro.show = false;
    await carregarMonstros();
  } catch {
    mostrarNotificacao(store.erro || '💀 O ritual falhou!', 'negative');
  }
};

const confirmarExclusao = (monstro: MonstroDTO) => {
  modalExclusao.monstro = monstro;
  modalExclusao.show = true;
};

const executarExclusao = async () => {
  if (!modalExclusao.monstro?.idMonstro) return;
  try {
    await store.removerMonstro(modalExclusao.monstro.idMonstro);
    mostrarNotificacao('☠️ Monstro removido do bestiário!', 'positive');
    modalExclusao.show = false;
    await carregarMonstros();
  } catch {
    mostrarNotificacao('💀 A remoção falhou!', 'negative');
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
  carregarMonstros();
});
</script>
