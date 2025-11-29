import { defineStore } from 'pinia';
import type { ArmaDTO } from 'src/models/dto/ArmaDTO';
import type { ArmaFilter } from 'src/models/filter/ArmaFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';
import { ArmaService } from 'src/services/ArmaService';

interface EstadoArma {
  lista: ArmaDTO[];
  armaSelecionada: ArmaDTO | null;
  pagina: Page<ArmaDTO> | null;
  carregando: boolean;
  erro: string | null;
}

export const useArmaStore = defineStore('arma', {
  state: (): EstadoArma => ({
    lista: [],
    armaSelecionada: null,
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
        const armas = await ArmaService.listar();
        this.lista = armas;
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
        const arma = await ArmaService.buscarPorId(id);
        this.armaSelecionada = arma;
        return arma;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async criarArma(arma: ArmaDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const novaArma = await ArmaService.criar(arma);
        this.lista.push(novaArma);
        return novaArma;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async atualizarArma(id: number, arma: ArmaDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const armaAtualizada = await ArmaService.atualizar(id, arma);
        const indice = this.lista.findIndex((a) => a.idArma === id);
        if (indice !== -1) {
          this.lista[indice] = armaAtualizada;
        }
        if (this.armaSelecionada?.idArma === id) {
          this.armaSelecionada = armaAtualizada;
        }
        return armaAtualizada;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async removerArma(id: number) {
      this.carregando = true;
      this.limparErro();
      try {
        await ArmaService.remover(id);
        this.lista = this.lista.filter((a) => a.idArma !== id);
        if (this.armaSelecionada?.idArma === id) {
          this.armaSelecionada = null;
        }
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async buscarArmas(filtro: ArmaFilter, paginacao?: PageableRequest) {
      this.carregando = true;
      this.limparErro();
      try {
        const pagina = await ArmaService.buscar(filtro, paginacao);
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
