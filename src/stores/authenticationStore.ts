import { defineStore } from 'pinia';
import type { UsuarioAutenticacaoDTO } from 'src/models/UsuarioAutenticacaoDTO';
import type { UsuarioDTO } from 'src/models/dto/UsuarioDTO';
import { AuthenticationService } from 'src/services/AuthenticationService';

interface EstadoAutenticacao {
  token: string | null;
  usuarioAutenticado: UsuarioDTO | null;
  carregando: boolean;
  erro: string | null;
}

export const useAuthenticationStore = defineStore('authentication', {
  state: (): EstadoAutenticacao => ({
    token: null,
    usuarioAutenticado: null,
    carregando: false,
    erro: null,
  }),

  getters: {
    estaCarregando: (estado) => estado.carregando,
    temErro: (estado) => !!estado.erro,
    estaAutenticado: (estado) => !!estado.token,
    role: (estado) => estado.usuarioAutenticado?.tipoUsuario ?? null,
    isAdmin: (estado) => estado.usuarioAutenticado?.tipoUsuario === 'admin',
    isMestre: (estado) => estado.usuarioAutenticado?.tipoUsuario === 'mestre',
    isAventureiro: (estado) => estado.usuarioAutenticado?.tipoUsuario === 'aventureiro',
  },

  actions: {
    definirErro(erro: unknown) {
      if (erro instanceof Error) this.erro = erro.message;
      else if (typeof erro === 'string') this.erro = erro;
      else this.erro = 'Erro inesperado';
    },

    limparErro() {
      this.erro = null;
    },

    async login(credenciais: UsuarioAutenticacaoDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const resposta = await AuthenticationService.login(credenciais);
        this.token = resposta.token ?? null;
        this.usuarioAutenticado = resposta.usuario ?? null;

        if (this.token) localStorage.setItem('jwt', this.token);
        if (this.usuarioAutenticado)
          localStorage.setItem('usuario', JSON.stringify(this.usuarioAutenticado));

        return resposta;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    logout() {
      this.token = null;
      this.usuarioAutenticado = null;
      this.erro = null;

      localStorage.removeItem('jwt');
      localStorage.removeItem('usuario');
    },
  },
});
