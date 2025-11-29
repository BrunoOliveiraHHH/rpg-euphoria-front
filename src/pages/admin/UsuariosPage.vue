<template>
  <q-page class="q-pa-md rpg-background">
    <!-- Cabeçalho Estilo RPG -->
    <div class="row items-center q-mb-lg">
      <div class="col">
        <div class="rpg-title text-gold text-weight-bold q-mb-xs">GRIMÓRIO DOS USUÁRIOS</div>
        <div class="rpg-subtitle text-silver">Tome conta do reino digital</div>
      </div>
      <div class="col-auto">
        <q-btn
          class="rpg-button rpg-button-primary"
          icon="add"
          label="Conjurar Usuário"
          @click="abrirDialogNovoUsuario"
        />
      </div>
    </div>

    <!-- Filtros Estilo Pergaminho -->
    <q-card class="q-mb-lg rpg-parchment">
      <q-card-section class="rpg-parchment-header">
        <div class="text-h6 text-black text-weight-bold">⚗️ Filtros de Busca</div>
      </q-card-section>
      <q-card-section>
        <q-form @submit="buscarUsuarios" class="q-gutter-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6 col-md-3">
              <q-input
                v-model="filtroLocal.nome"
                label="Nome do Aventureiro"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-3">
              <q-input
                v-model="filtroLocal.email"
                label="Sinal Mágico"
                type="email"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-2">
              <q-select
                v-model="filtroLocal.tipoUsuario"
                :options="tiposUsuarioRpg"
                label="Classe"
                outlined
                dense
                clearable
                class="rpg-select"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-2">
              <q-select
                v-model="filtroLocal.statusOnline"
                :options="statusOnlineRpg"
                label="Estado"
                outlined
                dense
                clearable
                class="rpg-select"
              />
            </div>
            <div class="col-12 col-sm-6 col-md-2">
              <q-select
                v-model="filtroLocal.ativo"
                :options="statusAtivoRpg"
                label="Alinhamento"
                outlined
                dense
                clearable
                emit-value
                map-options
                class="rpg-select"
              />
            </div>
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <q-input
                v-model="filtroLocal.dataCadastroInicio"
                label="Data do Início da Jornada"
                type="date"
                outlined
                dense
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="filtroLocal.dataCadastroFim"
                label="Data do Fim da Jornada"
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
              label="Limpar Pergaminho"
              @click="limparFiltros"
            />
            <q-btn
              type="submit"
              class="rpg-button rpg-button-primary"
              icon="search"
              label="Buscar nos Anais"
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
              🧙‍♂️ Total: {{ store.pagina?.totalElements || 0 }} Aventureiros
            </div>
          </div>
          <div class="col-auto">
            <q-btn
              class="rpg-button rpg-button-secondary"
              color="secondary"
              icon="refresh"
              label="Atualizar Visão"
              @click="carregarUsuarios"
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
          row-key="id"
          binary-state-sort
          flat
          bordered
          @request="onRequest"
          class="rpg-table"
        >
          <template #body-cell-ativo="props">
            <q-td :props="props">
              <q-badge
                class="rpg-badge"
                :class="`rpg-badge-${classAtivo(props.row.ativo)}`"
                :label="labelAtivo(props.row.ativo)"
              />
            </q-td>
          </template>

          <template #body-cell-statusOnline="props">
            <q-td :props="props">
              <q-badge
                class="rpg-badge"
                :class="`rpg-badge-${badge(props.row.statusOnline)}`"
                :label="label(props.row.statusOnline)"
              />
            </q-td>
          </template>

          <template #body-cell-tipoUsuario="props">
            <q-td :props="props">
              <div class="rpg-class-badge">
                {{ getClassIcon(props.row.tipoUsuario) }} {{ getClassName(props.row.tipoUsuario) }}
              </div>
            </q-td>
          </template>

          <template #body-cell-acoes="props">
            <q-td :props="props" class="q-gutter-xs">
              <q-btn
                icon="visibility"
                class="rpg-action-btn rpg-action-info"
                dense
                size="sm"
                @click="visualizarUsuario(props.row)"
              >
                <q-tooltip class="rpg-tooltip">Examinar</q-tooltip>
              </q-btn>
              <q-btn
                icon="edit"
                class="rpg-action-btn rpg-action-warning"
                dense
                size="sm"
                @click="editarUsuario(props.row)"
              >
                <q-tooltip class="rpg-tooltip">Transmutar</q-tooltip>
              </q-btn>
              <q-btn
                v-if="props.row.ativo"
                icon="block"
                class="rpg-action-btn rpg-action-danger"
                dense
                size="sm"
                @click="desativarUsuario(props.row)"
              >
                <q-tooltip class="rpg-tooltip">Exilar</q-tooltip>
              </q-btn>
              <q-btn
                v-else
                icon="check"
                class="rpg-action-btn rpg-action-success"
                dense
                size="sm"
                @click="ativarUsuario(props.row)"
              >
                <q-tooltip class="rpg-tooltip">Ressuscitar</q-tooltip>
              </q-btn>
              <q-btn
                icon="delete"
                class="rpg-action-btn rpg-action-danger"
                dense
                size="sm"
                @click="confirmarExclusao(props.row)"
              >
                <q-tooltip class="rpg-tooltip">Banir</q-tooltip>
              </q-btn>
            </q-td>
          </template>

          <template #loading>
            <q-inner-loading showing class="rpg-loading">
              <div class="text-gold">Consultando os oráculos...</div>
            </q-inner-loading>
          </template>

          <template #no-data>
            <div class="full-width row flex-center text-gold q-gutter-sm">
              <q-icon size="2em" name="search_off" />
              <span>Nenhum aventureiro encontrado nos reinos...</span>
            </div>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <!-- Modal de Confirmação de Exclusão -->
    <RpgConfirmModal
      v-model="modalExclusao.show"
      title="BANIR AVENTUREIRO"
      :message="modalExclusaoMessage"
      type="danger"
      confirm-text="BANIR"
      cancel-text="RECUAR"
      :loading="store.carregando"
      @confirm="executarExclusao"
    />

    <!-- Modal de Usuário -->
    <RpgFormModal
      v-model="modalUsuario.show"
      :title="modalUsuarioTitle"
      confirm-text="CONCLUIR MAGIA"
      cancel-text="CANCELAR FEITIÇO"
      :loading="store.carregando"
      @confirm="salvarUsuario"
    >
      <template #form>
        <q-form class="q-gutter-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <q-input
                v-model="usuarioLocal.nome"
                label="Nome do Aventureiro *"
                outlined
                dense
                class="rpg-input"
                :rules="[(val) => !!val || 'O nome é obrigatório']"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="usuarioLocal.email"
                label="Sinal Mágico (Email) *"
                type="email"
                outlined
                dense
                class="rpg-input"
                :rules="[
                  (val) => !!val || 'O sinal mágico é obrigatório',
                  (val) => /.+@.+\..+/.test(val) || 'O sinal mágico deve ser válido',
                ]"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-select
                v-model="usuarioLocal.tipoUsuario"
                :options="tiposUsuarioRpg"
                label="Classe *"
                outlined
                dense
                class="rpg-select"
                :rules="[(val) => !!val || 'A classe é obrigatória']"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-select
                v-model="usuarioLocal.statusOnline"
                :options="statusOnlineRpg"
                label="Estado Espiritual"
                outlined
                dense
                class="rpg-select"
              />
            </div>
          </div>
        </q-form>
      </template>
    </RpgFormModal>

    <!-- Modal de Visualização -->
    <RpgConfirmModal
      v-model="modalVisualizacao.show"
      title="📖 FICHA DO AVENTUREIRO"
      :message="modalVisualizacaoMessage"
      type="info"
      confirm-text="FECHAR"
      :show-confirm="true"
      :show-cancel="false"
      @confirm="modalVisualizacao.show = false"
    />

    <!-- Modais de Confirmação -->
    <RpgConfirmModal
      v-model="modalAtivacao.show"
      :title="modalAtivacao.title"
      :message="modalAtivacao.message"
      type="success"
      confirm-text="CONFIRMAR"
      cancel-text="CANCELAR"
      :loading="store.carregando"
      @confirm="modalAtivacao.confirm()"
    />

    <RpgConfirmModal
      v-model="modalDesativacao.show"
      :title="modalDesativacao.title"
      :message="modalDesativacao.message"
      type="warning"
      confirm-text="CONFIRMAR"
      cancel-text="CANCELAR"
      :loading="store.carregando"
      @confirm="modalDesativacao.confirm()"
    />

    <!-- Loading RPG -->
    <q-inner-loading :showing="store.carregando" class="rpg-loading">
      <div class="text-gold text-weight-bold">Consultando os grimoires antigos...</div>
      <q-spinner-gears size="50px" color="gold" />
    </q-inner-loading>
  </q-page>
</template>

<script setup lang="ts">
/* eslint-disable */
import { reactive, onMounted, computed } from 'vue';
import { useUsuarioStore } from 'src/stores/usuarioStore';
import { useQuasar } from 'quasar';
import RpgConfirmModal from 'components/RpgConfirmModal.vue';
import RpgFormModal from 'components/RpgFormModal.vue';
import type { UsuarioFilter } from 'src/models/filter/UsuarioFilter';
import type { UsuarioDTO } from 'src/models/dto/UsuarioDTO';

const $q = useQuasar();
const store = useUsuarioStore();

// Estados reativos
const filtroLocal = reactive<UsuarioFilter>({});
const usuarioLocal = reactive<Partial<UsuarioDTO>>({});

// Estados dos modais
const modalUsuario = reactive({
  show: false,
  modo: 'criar' as 'criar' | 'editar',
});

const modalExclusao = reactive({
  show: false,
  usuario: null as UsuarioDTO | null,
});

const modalVisualizacao = reactive({
  show: false,
  usuario: null as UsuarioDTO | null,
});

const modalAtivacao = reactive({
  show: false,
  title: '',
  message: '',
  confirm: () => {},
});

const modalDesativacao = reactive({
  show: false,
  title: '',
  message: '',
  confirm: () => {},
});

// Computed
const modalUsuarioTitle = computed(() =>
  modalUsuario.modo === 'criar' ? '🧞 CONJURAR USUÁRIO' : '🔮 TRANSMUTAR USUÁRIO',
);

const modalExclusaoMessage = computed(
  () =>
    `Você está prestes a banir <strong class="text-gold">${modalExclusao.usuario?.nome}</strong> dos reinos!<br>
   <span class="text-blight">⚠️ Esta maldição é irreversível!</span>`,
);

const modalVisualizacaoMessage = computed(() => {
  if (!modalVisualizacao.usuario) return '';
  return `
    <div class="rpg-dialog-text"><strong>📜 ID:</strong> ${modalVisualizacao.usuario.id}</div>
    <div class="rpg-dialog-text"><strong>🏷️ Nome:</strong> ${modalVisualizacao.usuario.nome}</div>
    <div class="rpg-dialog-text"><strong>🔮 Sinal Mágico:</strong> ${modalVisualizacao.usuario.email}</div>
    <div class="rpg-dialog-text"><strong>⚔️ Classe:</strong> ${getClassName(modalVisualizacao.usuario.tipoUsuario || '')}</div>
    <div class="rpg-dialog-text"><strong>📍 Estado:</strong> ${label(modalVisualizacao.usuario.statusOnline || '')}</div>
    <div class="rpg-dialog-text"><strong>✨ Alinhamento:</strong> ${modalVisualizacao.usuario.ativo ? 'Luz' : 'Trevas'}</div>
  `;
});

// Opções para selects
const tiposUsuarioRpg = [
  { label: '🧙‍♂️ Arquimago (Admin)', value: 'ADMIN' },
  { label: '⚔️ Guerreiro (User)', value: 'JOGADOR' },
  { label: '🛡️ Guardião (Moderator)', value: 'MODERATOR' },
];

const statusOnlineRpg = [
  { label: '🟢 No Campo de Batalha', value: 'ONLINE' },
  { label: '⚫ Nas Sombras', value: 'OFFLINE' },
  { label: '🟡 Em Missão', value: 'AUSENTE' },
];

const statusAtivoRpg = [
  { label: '✨ Alinhamento da Luz', value: 'ATIVO' },
  { label: '🌑 Alinhamento das Trevas', value: 'INATIVO' },
];

// Colunas da tabela
const colunasTabelaRpg = [
  { name: 'id', label: '📜 ID', field: 'id', align: 'left' as const, sortable: true },
  {
    name: 'nome',
    label: '🏷️ Nome do Aventureiro',
    field: 'nome',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'email',
    label: '🔮 Sinal Mágico',
    field: 'email',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'tipoUsuario',
    label: '⚔️ Classe',
    field: 'tipoUsuario',
    align: 'left' as const,
    sortable: true,
  },
  {
    name: 'statusOnline',
    label: '📍 Estado',
    field: 'statusOnline',
    align: 'center' as const,
    sortable: true,
  },
  {
    name: 'ativo',
    label: '✨ Alinhamento',
    field: 'ativo',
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
  sortBy: 'id',
  descending: false,
}));

// Métodos auxiliares
const getClassIcon = (tipo: string) => {
  const icons: { [key: string]: string } = { ADMIN: '🧙‍♂️', JOGADOR: '⚔️', MODERATOR: '🛡️' };
  return icons[tipo] || '❓';
};

const getClassName = (tipo: string) => {
  const names: { [key: string]: string } = {
    ADMIN: 'Arquimago',
    JOGADOR: 'Guerreiro',
    MODERATOR: 'Guardião',
  };
  return names[tipo] || tipo;
};

const badge = (value: string) => {
  if (value === 'ONLINE') return 'success';
  if (value === 'AUSENTE') return 'warning';
  return 'danger';
};

const label = (value: string) => {
  if (value === 'ONLINE') return '🟢 Online';
  if (value === 'AUSENTE') return '🟡 Ausente';
  return '⚫ Offline';
};

const classAtivo = (value: string) => {
  if (value === 'ATIVO') return 'success';
  return 'danger';
};

const labelAtivo = (value: string) => {
  if (value === 'ATIVO') return '✨ Luz';
  return '🌑 Trevas';
};

// Métodos principais
const carregarUsuarios = async () => {
  try {
    await store.buscarUsuarios(filtroLocal, {
      page: paginacao.value.page - 1,
      size: paginacao.value.rowsPerPage,
    });
  } catch {
    mostrarNotificacao('Erro ao carregar usuários', 'negative');
  }
};

const buscarUsuarios = async () => {
  await carregarUsuarios();
};

const limparFiltros = () => {
  Object.keys(filtroLocal).forEach((key) => delete (filtroLocal as any)[key]);
  carregarUsuarios();
};

const onRequest = async (props: { pagination: any }) => {
  const { page, rowsPerPage } = props.pagination;
  await store.buscarUsuarios(filtroLocal, { page: page - 1, size: rowsPerPage });
};

const abrirDialogNovoUsuario = () => {
  Object.keys(usuarioLocal).forEach((key) => delete (usuarioLocal as any)[key]);
  modalUsuario.modo = 'criar';
  modalUsuario.show = true;
};

const editarUsuario = (usuario: UsuarioDTO) => {
  Object.assign(usuarioLocal, usuario);
  modalUsuario.modo = 'editar';
  modalUsuario.show = true;
};

const visualizarUsuario = async (usuario: UsuarioDTO) => {
  try {
    await store.carregarPorId(usuario.id!);
    modalVisualizacao.usuario = store.usuarioSelecionado;
    modalVisualizacao.show = true;
  } catch {
    mostrarNotificacao('Erro ao carregar dados do usuário', 'negative');
  }
};

const salvarUsuario = async () => {
  try {
    if (modalUsuario.modo === 'criar') {
      await store.criarUsuario(usuarioLocal as UsuarioDTO);
      mostrarNotificacao('🎉 Aventureiro conjurado com sucesso!', 'positive');
    } else {
      await store.atualizarUsuario(usuarioLocal.id!, usuarioLocal as UsuarioDTO);
      mostrarNotificacao('🔮 Aventureiro transmutado com sucesso!', 'positive');
    }
    modalUsuario.show = false;
    await carregarUsuarios();
  } catch {
    mostrarNotificacao(store.erro || '💀 O feitiço falhou!', 'negative');
  }
};

const ativarUsuario = (usuario: UsuarioDTO) => {
  modalAtivacao.title = '✨ RESSUSCITAR AVENTUREIRO';
  modalAtivacao.message = `Deseja trazer ${usuario.nome} de volta à luz?`;
  modalAtivacao.confirm = async () => {
    try {
      await store.ativarUsuario(usuario.id!);
      mostrarNotificacao('🌟 Aventureiro retornou à luz!', 'positive');
      modalAtivacao.show = false;
      await carregarUsuarios();
    } catch {
      mostrarNotificacao('💀 O ritual de ressurreição falhou!', 'negative');
    }
  };
  modalAtivacao.show = true;
};

const desativarUsuario = (usuario: UsuarioDTO) => {
  modalDesativacao.title = '🌑 EXILAR AVENTUREIRO';
  modalDesativacao.message = `Deseja enviar ${usuario.nome} para as trevas?`;
  modalDesativacao.confirm = async () => {
    try {
      await store.desativarUsuario(usuario.id!);
      mostrarNotificacao('⚰️ Aventureiro foi exilado!', 'positive');
      modalDesativacao.show = false;
      await carregarUsuarios();
    } catch {
      mostrarNotificacao('💀 O feitiço de exílio falhou!', 'negative');
    }
  };
  modalDesativacao.show = true;
};

const confirmarExclusao = (usuario: UsuarioDTO) => {
  modalExclusao.usuario = usuario;
  modalExclusao.show = true;
};

const executarExclusao = async () => {
  if (!modalExclusao.usuario?.id) return;
  try {
    await store.removerUsuario(modalExclusao.usuario.id);
    mostrarNotificacao('☠️ Aventureiro foi banido dos reinos!', 'positive');
    modalExclusao.show = false;
    await carregarUsuarios();
  } catch {
    mostrarNotificacao('💀 O banimento falhou!', 'negative');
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
  carregarUsuarios();
});
</script>
