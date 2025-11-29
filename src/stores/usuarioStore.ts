import { defineStore } from 'pinia';
import type { UsuarioDTO } from 'src/models/dto/UsuarioDTO';
import type { UsuarioFilter } from 'src/models/filter/UsuarioFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';
import { UsuarioService } from 'src/services/UsuarioService';

interface EstadoUsuario {
  lista: UsuarioDTO[];
  usuarioSelecionado: UsuarioDTO | null;
  pagina: Page<UsuarioDTO> | null;
  carregando: boolean;
  erro: string | null;
}

export const useUsuarioStore = defineStore('usuario', {
  state: (): EstadoUsuario => ({
    lista: [],
    usuarioSelecionado: null,
    pagina: null,
    carregando: false,
    erro: null,
  }),

  getters: {
    estaCarregando: (estado) => estado.carregando,
    temErro: (estado) => !!estado.erro,
  },

  actions: {
    definirErro(erro: unknown) {
      if (erro instanceof Error) {
        this.erro = erro.message;
      } else if (typeof erro === 'string') {
        this.erro = erro;
      } else {
        this.erro = 'Erro inesperado';
      }
    },

    limparErro() {
      this.erro = null;
    },

    async carregarTodos() {
      this.carregando = true;
      this.limparErro();
      try {
        const usuarios = await UsuarioService.listar();
        this.lista = usuarios;
      } catch (erro) {
        this.definirErro(erro);
      } finally {
        this.carregando = false;
      }
    },

    async carregarPorId(id: number) {
      this.carregando = true;
      this.limparErro();
      try {
        const usuario = await UsuarioService.buscarPorId(id);
        this.usuarioSelecionado = usuario;
        return usuario;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async criarUsuario(usuario: UsuarioDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const novoUsuario = await UsuarioService.criar(usuario);
        this.lista.push(novoUsuario);
        return novoUsuario;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async atualizarUsuario(id: number, usuario: UsuarioDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const usuarioAtualizado = await UsuarioService.atualizar(id, usuario);
        const indice = this.lista.findIndex((u) => u.id === id);
        if (indice !== -1) {
          this.lista[indice] = usuarioAtualizado;
        }
        if (this.usuarioSelecionado?.id === id) {
          this.usuarioSelecionado = usuarioAtualizado;
        }
        return usuarioAtualizado;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async removerUsuario(id: number) {
      this.carregando = true;
      this.limparErro();
      try {
        await UsuarioService.remover(id);
        this.lista = this.lista.filter((u) => u.id !== id);
        if (this.usuarioSelecionado?.id === id) {
          this.usuarioSelecionado = null;
        }
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async buscarUsuarios(filtro: UsuarioFilter, paginacao?: PageableRequest) {
      this.carregando = true;
      this.limparErro();
      try {
        const pagina = await UsuarioService.buscar(filtro, paginacao);
        this.pagina = pagina;
        this.lista = pagina.content;
        return pagina;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async buscarPorStatusOnline(statusOnline: string) {
      this.carregando = true;
      this.limparErro();
      try {
        const usuarios = await UsuarioService.buscarPorStatusOnline(statusOnline);
        this.lista = usuarios;
      } catch (erro) {
        this.definirErro(erro);
      } finally {
        this.carregando = false;
      }
    },

    async buscarPorTipoUsuario(tipoUsuario: string) {
      this.carregando = true;
      this.limparErro();
      try {
        const usuarios = await UsuarioService.buscarPorTipoUsuario(tipoUsuario);
        this.lista = usuarios;
      } catch (erro) {
        this.definirErro(erro);
      } finally {
        this.carregando = false;
      }
    },

    async ativarUsuario(id: number) {
      this.carregando = true;
      this.limparErro();
      try {
        const usuario = await UsuarioService.ativar(id);
        const indice = this.lista.findIndex((u) => u.id === id);
        if (indice !== -1) {
          this.lista[indice] = usuario;
        }
        if (this.usuarioSelecionado?.id === id) {
          this.usuarioSelecionado = usuario;
        }
        return usuario;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async desativarUsuario(id: number) {
      this.carregando = true;
      this.limparErro();
      try {
        const usuario = await UsuarioService.desativar(id);
        const indice = this.lista.findIndex((u) => u.id === id);
        if (indice !== -1) {
          this.lista[indice] = usuario;
        }
        if (this.usuarioSelecionado?.id === id) {
          this.usuarioSelecionado = usuario;
        }
        return usuario;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async verificarNomeUsuario(nome: string) {
      this.carregando = true;
      this.limparErro();
      try {
        return await UsuarioService.verificarNome(nome);
      } catch (erro) {
        this.definirErro(erro);
        return false;
      } finally {
        this.carregando = false;
      }
    },

    async verificarEmailUsuario(email: string) {
      this.carregando = true;
      this.limparErro();
      try {
        return await UsuarioService.verificarEmail(email);
      } catch (erro) {
        this.definirErro(erro);
        return false;
      } finally {
        this.carregando = false;
      }
    },
  },
});
