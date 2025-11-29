import { defineStore } from 'pinia';
import type { DurabilidadeDTO } from 'src/models/dto/DurabilidadeDTO';
import type { DurabilidadeFilter } from 'src/models/filter/DurabilidadeFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';
import { DurabilidadeService } from 'src/services/DurabilidadeService';

interface EstadoDurabilidade {
  lista: DurabilidadeDTO[];
  durabilidadeSelecionada: DurabilidadeDTO | null;
  pagina: Page<DurabilidadeDTO> | null;
  carregando: boolean;
  erro: string | null;
}

export const useDurabilidadeStore = defineStore('durabilidade', {
  state: (): EstadoDurabilidade => ({
    lista: [],
    durabilidadeSelecionada: null,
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
        const durabilidades = await DurabilidadeService.listar();
        this.lista = durabilidades;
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
        const durabilidade = await DurabilidadeService.buscarPorId(id);
        this.durabilidadeSelecionada = durabilidade;
        return durabilidade;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async criarDurabilidade(durabilidade: DurabilidadeDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const novaDurabilidade = await DurabilidadeService.criar(durabilidade);
        this.lista.push(novaDurabilidade);
        return novaDurabilidade;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async atualizarDurabilidade(id: number, durabilidade: DurabilidadeDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const durabilidadeAtualizada = await DurabilidadeService.atualizar(id, durabilidade);
        const indice = this.lista.findIndex((d) => d.idDurabilidade === id);
        if (indice !== -1) {
          this.lista[indice] = durabilidadeAtualizada;
        }
        if (this.durabilidadeSelecionada?.idDurabilidade === id) {
          this.durabilidadeSelecionada = durabilidadeAtualizada;
        }
        return durabilidadeAtualizada;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async removerDurabilidade(id: number) {
      this.carregando = true;
      this.limparErro();
      try {
        await DurabilidadeService.remover(id);
        this.lista = this.lista.filter((d) => d.idDurabilidade !== id);
        if (this.durabilidadeSelecionada?.idDurabilidade === id) {
          this.durabilidadeSelecionada = null;
        }
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async buscarDurabilidades(filtro: DurabilidadeFilter, paginacao?: PageableRequest) {
      this.carregando = true;
      this.limparErro();
      try {
        const pagina = await DurabilidadeService.buscar(filtro, paginacao);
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
