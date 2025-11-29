import { defineStore } from 'pinia';
import type { TipoVeiculoDTO } from 'src/models/dto/TipoVeiculoDTO';
import type { TipoVeiculoFilter } from 'src/models/filter/TipoVeiculoFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';
import { TipoVeiculoService } from 'src/services/TipoVeiculoService';

interface EstadoTipoVeiculo {
  lista: TipoVeiculoDTO[];
  tipoVeiculoSelecionado: TipoVeiculoDTO | null;
  pagina: Page<TipoVeiculoDTO> | null;
  carregando: boolean;
  erro: string | null;
}

export const useTipoVeiculoStore = defineStore('tipoVeiculo', {
  state: (): EstadoTipoVeiculo => ({
    lista: [],
    tipoVeiculoSelecionado: null,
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
        const tiposVeiculo = await TipoVeiculoService.listar();
        this.lista = tiposVeiculo;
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
        const tipoVeiculo = await TipoVeiculoService.buscarPorId(id);
        this.tipoVeiculoSelecionado = tipoVeiculo;
        return tipoVeiculo;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async criarTipoVeiculo(tipoVeiculo: TipoVeiculoDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const novoTipoVeiculo = await TipoVeiculoService.criar(tipoVeiculo);
        this.lista.push(novoTipoVeiculo);
        return novoTipoVeiculo;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async atualizarTipoVeiculo(id: number, tipoVeiculo: TipoVeiculoDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const tipoVeiculoAtualizado = await TipoVeiculoService.atualizar(id, tipoVeiculo);
        const indice = this.lista.findIndex((t) => t.idTipoVeiculo === id);
        if (indice !== -1) {
          this.lista[indice] = tipoVeiculoAtualizado;
        }
        if (this.tipoVeiculoSelecionado?.idTipoVeiculo === id) {
          this.tipoVeiculoSelecionado = tipoVeiculoAtualizado;
        }
        return tipoVeiculoAtualizado;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async removerTipoVeiculo(id: number) {
      this.carregando = true;
      this.limparErro();
      try {
        await TipoVeiculoService.remover(id);
        this.lista = this.lista.filter((t) => t.idTipoVeiculo !== id);
        if (this.tipoVeiculoSelecionado?.idTipoVeiculo === id) {
          this.tipoVeiculoSelecionado = null;
        }
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async buscarTiposVeiculo(filtro: TipoVeiculoFilter, paginacao?: PageableRequest) {
      this.carregando = true;
      this.limparErro();
      try {
        const pagina = await TipoVeiculoService.buscar(filtro, paginacao);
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
