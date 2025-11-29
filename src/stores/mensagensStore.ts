import { defineStore } from 'pinia';
import type { MensagensDTO } from 'src/models/dto/MensagensDTO';
import type { MensagensFilter } from 'src/models/filter/MensagensFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';
import { MensagensService } from 'src/services/MensagensService';

interface EstadoMensagens {
  lista: MensagensDTO[];
  mensagemSelecionada: MensagensDTO | null;
  pagina: Page<MensagensDTO> | null;
  carregando: boolean;
  erro: string | null;
}

export const useMensagensStore = defineStore('mensagens', {
  state: (): EstadoMensagens => ({
    lista: [],
    mensagemSelecionada: null,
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
        const mensagens = await MensagensService.listar();
        this.lista = mensagens;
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
        const mensagem = await MensagensService.buscarPorId(id);
        this.mensagemSelecionada = mensagem;
        return mensagem;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async criarMensagem(mensagem: MensagensDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const novaMensagem = await MensagensService.criar(mensagem);
        this.lista.push(novaMensagem);
        return novaMensagem;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async atualizarMensagem(id: number, mensagem: MensagensDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const mensagemAtualizada = await MensagensService.atualizar(id, mensagem);
        const indice = this.lista.findIndex((m) => m.codMsg === id);
        if (indice !== -1) {
          this.lista[indice] = mensagemAtualizada;
        }
        if (this.mensagemSelecionada?.codMsg === id) {
          this.mensagemSelecionada = mensagemAtualizada;
        }
        return mensagemAtualizada;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async removerMensagem(id: number) {
      this.carregando = true;
      this.limparErro();
      try {
        await MensagensService.remover(id);
        this.lista = this.lista.filter((m) => m.codMsg !== id);
        if (this.mensagemSelecionada?.codMsg === id) {
          this.mensagemSelecionada = null;
        }
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async buscarMensagens(filtro: MensagensFilter, paginacao?: PageableRequest) {
      this.carregando = true;
      this.limparErro();
      try {
        const pagina = await MensagensService.buscar(filtro, paginacao);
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
  },
});
