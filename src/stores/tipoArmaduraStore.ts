import { defineStore } from 'pinia';
import type { TipoArmaduraDTO } from 'src/models/dto/TipoArmaduraDTO';
import type { TipoArmaduraFilter } from 'src/models/filter/TipoArmaduraFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';
import { TipoArmaduraService } from 'src/services/TipoArmaduraService';

interface EstadoTipoArmadura {
  lista: TipoArmaduraDTO[];
  tipoArmaduraSelecionado: TipoArmaduraDTO | null;
  pagina: Page<TipoArmaduraDTO> | null;
  carregando: boolean;
  erro: string | null;
}

export const useTipoArmaduraStore = defineStore('tipoArmadura', {
  state: (): EstadoTipoArmadura => ({
    lista: [],
    tipoArmaduraSelecionado: null,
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
        const tiposArmadura = await TipoArmaduraService.listar();
        this.lista = tiposArmadura;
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
        const tipoArmadura = await TipoArmaduraService.buscarPorId(id);
        this.tipoArmaduraSelecionado = tipoArmadura;
        return tipoArmadura;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async criarTipoArmadura(tipoArmadura: TipoArmaduraDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const novoTipoArmadura = await TipoArmaduraService.criar(tipoArmadura);
        this.lista.push(novoTipoArmadura);
        return novoTipoArmadura;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async atualizarTipoArmadura(id: number, tipoArmadura: TipoArmaduraDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const tipoArmaduraAtualizado = await TipoArmaduraService.atualizar(id, tipoArmadura);
        const indice = this.lista.findIndex((t) => t.idTipoArmadura === id);
        if (indice !== -1) {
          this.lista[indice] = tipoArmaduraAtualizado;
        }
        if (this.tipoArmaduraSelecionado?.idTipoArmadura === id) {
          this.tipoArmaduraSelecionado = tipoArmaduraAtualizado;
        }
        return tipoArmaduraAtualizado;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async removerTipoArmadura(id: number) {
      this.carregando = true;
      this.limparErro();
      try {
        await TipoArmaduraService.remover(id);
        this.lista = this.lista.filter((t) => t.idTipoArmadura !== id);
        if (this.tipoArmaduraSelecionado?.idTipoArmadura === id) {
          this.tipoArmaduraSelecionado = null;
        }
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async buscarTiposArmadura(filtro: TipoArmaduraFilter, paginacao?: PageableRequest) {
      this.carregando = true;
      this.limparErro();
      try {
        const pagina = await TipoArmaduraService.buscar(filtro, paginacao);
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
