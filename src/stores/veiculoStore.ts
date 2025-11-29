import { defineStore } from 'pinia';
import type { VeiculoDTO } from 'src/models/dto/VeiculoDTO';
import type { VeiculoFilter } from 'src/models/filter/VeiculoFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';
import { VeiculoService } from 'src/services/VeiculoService';

interface EstadoVeiculo {
  lista: VeiculoDTO[];
  veiculoSelecionado: VeiculoDTO | null;
  pagina: Page<VeiculoDTO> | null;
  carregando: boolean;
  erro: string | null;
}

export const useVeiculoStore = defineStore('veiculo', {
  state: (): EstadoVeiculo => ({
    lista: [],
    veiculoSelecionado: null,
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
        const veiculos = await VeiculoService.listar();
        this.lista = veiculos;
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
        const veiculo = await VeiculoService.buscarPorId(id);
        this.veiculoSelecionado = veiculo;
        return veiculo;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async criarVeiculo(veiculo: VeiculoDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const novoVeiculo = await VeiculoService.criar(veiculo);
        this.lista.push(novoVeiculo);
        return novoVeiculo;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async atualizarVeiculo(id: number, veiculo: VeiculoDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const veiculoAtualizado = await VeiculoService.atualizar(id, veiculo);
        const indice = this.lista.findIndex((v) => v.idVeiculo === id);
        if (indice !== -1) {
          this.lista[indice] = veiculoAtualizado;
        }
        if (this.veiculoSelecionado?.idVeiculo === id) {
          this.veiculoSelecionado = veiculoAtualizado;
        }
        return veiculoAtualizado;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async removerVeiculo(id: number) {
      this.carregando = true;
      this.limparErro();
      try {
        await VeiculoService.remover(id);
        this.lista = this.lista.filter((v) => v.idVeiculo !== id);
        if (this.veiculoSelecionado?.idVeiculo === id) {
          this.veiculoSelecionado = null;
        }
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async buscarVeiculos(filtro: VeiculoFilter, paginacao?: PageableRequest) {
      this.carregando = true;
      this.limparErro();
      try {
        const pagina = await VeiculoService.buscar(filtro, paginacao);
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
