<template>
  <q-page class="q-pa-md rpg-background">
    <!-- Cabeçalho -->
    <div class="row items-center q-mb-lg">
      <div class="col">
        <div class="rpg-title text-gold text-weight-bold q-mb-xs">MENSAGENS DO ORÁCULO</div>
        <div class="rpg-subtitle text-silver">Registro das mensagens e presságios do sistema</div>
      </div>
    </div>

    <!-- Filtros -->
    <q-card class="q-mb-lg rpg-parchment">
      <q-card-section class="rpg-parchment-header">
        <div class="text-h6 text-black text-weight-bold">📜 Filtros de Mensagens</div>
      </q-card-section>
      <q-card-section>
        <q-form @submit="buscarMensagens" class="q-gutter-md">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-3">
              <q-input
                v-model.number="filtroLocal.codMsg"
                label="Código da mensagem"
                type="number"
                outlined
                dense
                clearable
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-9">
              <q-input
                v-model="filtroLocal.desMsg"
                label="Texto da mensagem (contém)"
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
                v-model="filtroLocal.datInsercaoInicio"
                label="Data de inserção (início)"
                type="datetime-local"
                outlined
                dense
                class="rpg-input"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="filtroLocal.datInsercaoFim"
                label="Data de inserção (fim)"
                type="datetime-local"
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
              label="Buscar mensagens"
              :loading="store.carregando"
            />
          </div>
        </q-form>
      </q-card-section>
    </q-card>

    <!-- Tabela (somente leitura) -->
    <q-card class="rpg-wooden-table">
      <q-card-section class="rpg-table-header">
        <div class="row items-center">
          <div class="col">
            <div class="text-h6 text-gold">
              📜 Total: {{ store.pagina?.totalElements || 0 }} Mensagens
            </div>
          </div>
          <div class="col-auto">
            <q-btn
              class="rpg-button rpg-button-secondary"
              icon="refresh"
              label="Atualizar oráculo"
              @click="carregarMensagens"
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
          row-key="codMsg"
          binary-state-sort
          flat
          bordered
          @request="onRequest"
          class="rpg-table"
        >
          <template #loading>
            <q-inner-loading showing class="rpg-loading">
              <div class="text-gold">Consultando as runas do oráculo...</div>
            </q-inner-loading>
          </template>

          <template #no-data>
            <div class="full-width row flex-center text-gold q-gutter-sm">
              <q-icon size="2em" name="search_off" />
              <span>Nenhuma mensagem encontrada...</span>
            </div>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <q-inner-loading :showing="store.carregando" class="rpg-loading">
      <div class="text-gold text-weight-bold">Lendo profecias armazenadas...</div>
      <q-spinner-gears size="50px" color="gold" />
    </q-inner-loading>
  </q-page>
</template>

<script setup lang="ts">
/* eslint-disable */
import { reactive, computed, onMounted } from 'vue';
import { useQuasar } from 'quasar';
import { useMensagensStore } from 'src/stores/mensagensStore';
import type { MensagensFilter } from 'src/models/filter/MensagensFilter';

const $q = useQuasar();
const store = useMensagensStore();

const filtroLocal = reactive<MensagensFilter>({});

const colunasTabelaRpg = [
  { name: 'codMsg', label: '📜 Código', field: 'codMsg', align: 'left' as const, sortable: true },
  { name: 'desMsg', label: '📖 Mensagem', field: 'desMsg', align: 'left' as const, sortable: true },
  {
    name: 'datInsercao',
    label: '⏱️ Data de inserção',
    field: 'datInsercao',
    align: 'left' as const,
    sortable: true,
  },
];

const paginacao = computed(() => ({
  page: store.pagina?.number ? store.pagina.number + 1 : 1,
  rowsPerPage: store.pagina?.size || 10,
  rowsNumber: store.pagina?.totalElements || 0,
  sortBy: 'codMsg',
  descending: true,
}));

const carregarMensagens = async () => {
  try {
    await store.buscarMensagens(filtroLocal, {
      page: paginacao.value.page - 1,
      size: paginacao.value.rowsPerPage,
    });
  } catch {
    mostrarNotificacao('Erro ao carregar mensagens', 'negative');
  }
};

const buscarMensagens = async () => {
  await carregarMensagens();
};

const limparFiltros = () => {
  Object.keys(filtroLocal).forEach((k) => delete (filtroLocal as any)[k]);
  carregarMensagens();
};

const onRequest = async (props: { pagination: any }) => {
  const { page, rowsPerPage, sortBy, descending } = props.pagination;
  await store.buscarMensagens(filtroLocal, {
    page: page - 1,
    size: rowsPerPage,
    sort: sortBy ?? 'asc',
  });
};

const mostrarNotificacao = (mensagem: string, tipo: 'positive' | 'negative' | 'warning') => {
  $q.notify({ message: mensagem, type: tipo, position: 'top-right', timeout: 4000 });
};

onMounted(() => {
  carregarMensagens();
});
</script>
