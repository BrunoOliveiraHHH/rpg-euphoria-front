import { defineStore } from 'pinia';
import type { MoedaDTO } from 'src/models/dto/MoedaDTO';
import type { MoedaFilter } from 'src/models/filter/MoedaFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';
import { MoedaService } from 'src/services/MoedaService';

interface EstadoMoeda {
  lista: MoedaDTO[];
  moedaSelecionada: MoedaDTO | null;
  pagina: Page<MoedaDTO> | null;
  carregando: boolean;
  erro: string | null;
}

export const useMoedaStore = defineStore('moeda', {
  state: (): EstadoMoeda => ({
    lista: [],
    moedaSelecionada: null,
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
        const moedas = await MoedaService.listar();
        this.lista = moedas;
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
        const moeda = await MoedaService.buscarPorId(id);
        this.moedaSelecionada = moeda;
        return moeda;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async criarMoeda(moeda: MoedaDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const novaMoeda = await MoedaService.criar(moeda);
        this.lista.push(novaMoeda);
        return novaMoeda;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async atualizarMoeda(id: number, moeda: MoedaDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const moedaAtualizada = await MoedaService.atualizar(id, moeda);
        const indice = this.lista.findIndex((m) => m.idMoeda === id);
        if (indice !== -1) {
          this.lista[indice] = moedaAtualizada;
        }
        if (this.moedaSelecionada?.idMoeda === id) {
          this.moedaSelecionada = moedaAtualizada;
        }
        return moedaAtualizada;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async removerMoeda(id: number) {
      this.carregando = true;
      this.limparErro();
      try {
        await MoedaService.remover(id);
        this.lista = this.lista.filter((m) => m.idMoeda !== id);
        if (this.moedaSelecionada?.idMoeda === id) {
          this.moedaSelecionada = null;
        }
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async buscarMoedas(filtro: MoedaFilter, paginacao?: PageableRequest) {
      this.carregando = true;
      this.limparErro();
      try {
        const pagina = await MoedaService.buscar(filtro, paginacao);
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
