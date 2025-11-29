import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('pages/LoginPage.vue'),
    meta: { public: true, title: 'Entrada no Reino' },
  },
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      {
        path: '',
        name: 'usuarios',
        component: () => import('src/pages/admin/UsuariosPage.vue'),
        meta: { title: '📜 Grimório dos Aventureiros' },
      },
      {
        path: 'usuarios',
        name: 'usuarios-alt',
        component: () => import('src/pages/admin/UsuariosPage.vue'),
        meta: { title: '📜 Grimório dos Aventureiros' },
      },
      {
        path: 'missoes',
        name: 'missoes',
        component: () => import('pages/MissoesPage.vue'),
        meta: { title: '🗺️ Missões Épicas do Reino' },
      },
      {
        path: 'itens',
        name: 'itens',
        component: () => import('pages/ItensPage.vue'),
        meta: { title: '🎒 Inventário Mágico e Artefatos' },
      },
      {
        path: 'inimigos',
        name: 'inimigos',
        component: () => import('pages/InimigosPage.vue'),
        meta: { title: '🐲 Grande Bestiário das Criaturas' },
      },
      {
        path: 'configuracoes',
        name: 'configuracoes',
        component: () => import('src/pages/configuracoes/ConfiguracoesPage.vue'),
        meta: { title: '⚙️ Salão das Configurações do Reino' },
        children: [
          {
            path: '',
            redirect: { name: 'durabilidade' },
          },
          {
            path: 'durabilidade',
            name: 'durabilidade',
            component: () => import('pages/configuracoes/DurabilidadePage.vue'),
            meta: { title: '🛡️ Forja da Durabilidade dos Itens' },
          },
          {
            path: 'escola-magia',
            name: 'escolaMagia',
            component: () => import('pages/configuracoes/EscolaMagiaPage.vue'),
            meta: { title: '✨ Arcanum das Escolas de Magia' },
          },
          {
            path: 'moeda',
            name: 'moeda',
            component: () => import('pages/configuracoes/MoedaPage.vue'),
            meta: { title: '💰 Conselho das Moedas e Tesouros' },
          },
          {
            path: 'nd-monstro',
            name: 'ndMonstro',
            component: () => import('pages/configuracoes/NdMonstroPage.vue'),
            meta: { title: '🧿 Orbe dos Níveis de Desafio (ND)' },
          },
          {
            path: 'parametro',
            name: 'parametro',
            component: () => import('pages/configuracoes/ParametroPage.vue'),
            meta: { title: '⚙️ Runas de Parâmetros do Sistema' },
          },
          {
            path: 'tipo-armadura',
            name: 'tipoArmadura',
            component: () => import('pages/configuracoes/TipoArmaduraPage.vue'),
            meta: { title: '🛡️ Arsenal dos Tipos de Armaduras' },
          },
          {
            path: 'tipo-monstro',
            name: 'tipoMonstro',
            component: () => import('pages/configuracoes/TipoMonstroPage.vue'),
            meta: { title: '👹 Bestiário dos Tipos de Criaturas' },
          },
          {
            path: 'tipo-veiculo',
            name: 'tipoVeiculo',
            component: () => import('pages/configuracoes/TipoVeiculoPage.vue'),
            meta: { title: '🏇 Estábulo de Montarias e Veículos' },
          },
        ],
      },
    ],
  },

  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
    meta: {
      public: true,
      title: '🧙‍♂️ Página Perdida nos Confins do Reino',
    },
  },
];

export default routes;
