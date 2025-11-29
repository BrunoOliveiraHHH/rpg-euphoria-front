import { defineStore } from 'pinia';
import type { TipoMonstroDTO } from 'src/models/dto/TipoMonstroDTO';
import type { TipoMonstroFilter } from 'src/models/filter/TipoMonstroFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';
import { TipoMonstroService } from 'src/services/TipoMonstroService';

interface EstadoTipoMonstro {
  lista: TipoMonstroDTO[];
  tipoMonstroSelecionado: TipoMonstroDTO | null;
  pagina: Page<TipoMonstroDTO> | null;
  carregando: boolean;
  erro: string | null;
}

export const useTipoMonstroStore = defineStore('tipoMonstro', {
  state: (): EstadoTipoMonstro => ({
    lista: [],
    tipoMonstroSelecionado: null,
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
        const tiposMonstro = await TipoMonstroService.listar();
        this.lista = tiposMonstro;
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
        const tipoMonstro = await TipoMonstroService.buscarPorId(id);
        this.tipoMonstroSelecionado = tipoMonstro;
        return tipoMonstro;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async criarTipoMonstro(tipoMonstro: TipoMonstroDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const novoTipoMonstro = await TipoMonstroService.criar(tipoMonstro);
        this.lista.push(novoTipoMonstro);
        return novoTipoMonstro;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async atualizarTipoMonstro(id: number, tipoMonstro: TipoMonstroDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const tipoMonstroAtualizado = await TipoMonstroService.atualizar(id, tipoMonstro);
        const indice = this.lista.findIndex((t) => t.idTipoMonstro === id);
        if (indice !== -1) {
          this.lista[indice] = tipoMonstroAtualizado;
        }
        if (this.tipoMonstroSelecionado?.idTipoMonstro === id) {
          this.tipoMonstroSelecionado = tipoMonstroAtualizado;
        }
        return tipoMonstroAtualizado;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async removerTipoMonstro(id: number) {
      this.carregando = true;
      this.limparErro();
      try {
        await TipoMonstroService.remover(id);
        this.lista = this.lista.filter((t) => t.idTipoMonstro !== id);
        if (this.tipoMonstroSelecionado?.idTipoMonstro === id) {
          this.tipoMonstroSelecionado = null;
        }
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async buscarTiposMonstro(filtro: TipoMonstroFilter, paginacao?: PageableRequest) {
      this.carregando = true;
      this.limparErro();
      try {
        const pagina = await TipoMonstroService.buscar(filtro, paginacao);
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
