import { defineStore } from 'pinia';
import type { MonstroDTO } from 'src/models/dto/MonstroDTO';
import type { MonstroFilter } from 'src/models/filter/MonstroFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';
import { MonstroService } from 'src/services/MonstroService';

interface EstadoMonstro {
  lista: MonstroDTO[];
  monstroSelecionado: MonstroDTO | null;
  pagina: Page<MonstroDTO> | null;
  carregando: boolean;
  erro: string | null;
}

export const useMonstroStore = defineStore('monstro', {
  state: (): EstadoMonstro => ({
    lista: [],
    monstroSelecionado: null,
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
        const monstros = await MonstroService.listar();
        this.lista = monstros;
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
        const monstro = await MonstroService.buscarPorId(id);
        this.monstroSelecionado = monstro;
        return monstro;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async criarMonstro(monstro: MonstroDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const novoMonstro = await MonstroService.criar(monstro);
        this.lista.push(novoMonstro);
        return novoMonstro;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async atualizarMonstro(id: number, monstro: MonstroDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const monstroAtualizado = await MonstroService.atualizar(id, monstro);
        const indice = this.lista.findIndex((m) => m.idMonstro === id);
        if (indice !== -1) {
          this.lista[indice] = monstroAtualizado;
        }
        if (this.monstroSelecionado?.idMonstro === id) {
          this.monstroSelecionado = monstroAtualizado;
        }
        return monstroAtualizado;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async removerMonstro(id: number) {
      this.carregando = true;
      this.limparErro();
      try {
        await MonstroService.remover(id);
        this.lista = this.lista.filter((m) => m.idMonstro !== id);
        if (this.monstroSelecionado?.idMonstro === id) {
          this.monstroSelecionado = null;
        }
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async buscarMonstros(filtro: MonstroFilter, paginacao?: PageableRequest) {
      this.carregando = true;
      this.limparErro();
      try {
        const pagina = await MonstroService.buscar(filtro, paginacao);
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
