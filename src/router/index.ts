import { defineRouter } from '#q-app/wrappers';
import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
  createWebHistory,
} from 'vue-router';
import routes from './routes';
import { useAuthenticationStore } from 'src/stores/authenticationStore';

export default defineRouter(function () {
  const createHistory = process.env.SERVER
    ? createMemoryHistory
    : process.env.VUE_ROUTER_MODE === 'history'
      ? createWebHistory
      : createWebHashHistory;

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
    history: createHistory(process.env.VUE_ROUTER_BASE),
  });

  Router.beforeEach((to) => {
    const auth = useAuthenticationStore();

    // DEBUG: Log para verificar as rotas
    console.log('=== ROUTE GUARD ===');
    console.log('To:', to.name, 'Path:', to.path);
    console.log(
      'Matched routes:',
      to.matched.map((r) => ({ name: r.name, meta: r.meta })),
    );
    console.log('User authenticated:', auth.estaAutenticado);

    if (typeof to.meta.title === 'string') {
      document.title = to.meta.title;
    } else {
      document.title = 'RPG - Euphoria';
    }

    // 🔥 CORREÇÃO: Verifica se ALGUMA das rotas no matched é pública
    const isPublic = to.matched.some((record) => record.meta.public);

    console.log('Is public route:', isPublic);

    if (isPublic) {
      return true;
    }

    if (!auth.estaAutenticado) {
      console.log('Redirecting to login');
      return { name: 'login' };
    }

    return true;
  });

  return Router;
});
