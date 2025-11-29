import { defineStore } from 'pinia';
import type { NdMonstroDTO } from 'src/models/dto/NdMonstroDTO';
import type { NdMonstroFilter } from 'src/models/filter/NdMonstroFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';
import { NdMonstroService } from 'src/services/NdMonstroService';

interface EstadoNdMonstro {
  lista: NdMonstroDTO[];
  ndMonstroSelecionado: NdMonstroDTO | null;
  pagina: Page<NdMonstroDTO> | null;
  carregando: boolean;
  erro: string | null;
}

export const useNdMonstroStore = defineStore('ndMonstro', {
  state: (): EstadoNdMonstro => ({
    lista: [],
    ndMonstroSelecionado: null,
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
        const ndMonstros = await NdMonstroService.listar();
        this.lista = ndMonstros;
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
        const ndMonstro = await NdMonstroService.buscarPorId(id);
        this.ndMonstroSelecionado = ndMonstro;
        return ndMonstro;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async criarNdMonstro(ndMonstro: NdMonstroDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const novoNdMonstro = await NdMonstroService.criar(ndMonstro);
        this.lista.push(novoNdMonstro);
        return novoNdMonstro;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async atualizarNdMonstro(id: number, ndMonstro: NdMonstroDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const ndMonstroAtualizado = await NdMonstroService.atualizar(id, ndMonstro);
        const indice = this.lista.findIndex((n) => n.idNdMonstro === id);
        if (indice !== -1) {
          this.lista[indice] = ndMonstroAtualizado;
        }
        if (this.ndMonstroSelecionado?.idNdMonstro === id) {
          this.ndMonstroSelecionado = ndMonstroAtualizado;
        }
        return ndMonstroAtualizado;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async removerNdMonstro(id: number) {
      this.carregando = true;
      this.limparErro();
      try {
        await NdMonstroService.remover(id);
        this.lista = this.lista.filter((n) => n.idNdMonstro !== id);
        if (this.ndMonstroSelecionado?.idNdMonstro === id) {
          this.ndMonstroSelecionado = null;
        }
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async buscarNdMonstros(filtro: NdMonstroFilter, paginacao?: PageableRequest) {
      this.carregando = true;
      this.limparErro();
      try {
        const pagina = await NdMonstroService.buscar(filtro, paginacao);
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
