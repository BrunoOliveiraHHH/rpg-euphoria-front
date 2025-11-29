import { defineStore } from 'pinia';
import type { MagiaDTO } from 'src/models/dto/MagiaDTO';
import type { MagiaFilter } from 'src/models/filter/MagiaFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';
import { MagiaService } from 'src/services/MagiaService';

interface EstadoMagia {
  lista: MagiaDTO[];
  magiaSelecionada: MagiaDTO | null;
  pagina: Page<MagiaDTO> | null;
  carregando: boolean;
  erro: string | null;
}

export const useMagiaStore = defineStore('magia', {
  state: (): EstadoMagia => ({
    lista: [],
    magiaSelecionada: null,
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
        const magias = await MagiaService.listar();
        this.lista = magias;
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
        const magia = await MagiaService.buscarPorId(id);
        this.magiaSelecionada = magia;
        return magia;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async criarMagia(magia: MagiaDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const novaMagia = await MagiaService.criar(magia);
        this.lista.push(novaMagia);
        return novaMagia;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async atualizarMagia(id: number, magia: MagiaDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const magiaAtualizada = await MagiaService.atualizar(id, magia);
        const indice = this.lista.findIndex((m) => m.idMagia === id);
        if (indice !== -1) {
          this.lista[indice] = magiaAtualizada;
        }
        if (this.magiaSelecionada?.idMagia === id) {
          this.magiaSelecionada = magiaAtualizada;
        }
        return magiaAtualizada;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async removerMagia(id: number) {
      this.carregando = true;
      this.limparErro();
      try {
        await MagiaService.remover(id);
        this.lista = this.lista.filter((m) => m.idMagia !== id);
        if (this.magiaSelecionada?.idMagia === id) {
          this.magiaSelecionada = null;
        }
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async buscarMagias(filtro: MagiaFilter, paginacao?: PageableRequest) {
      this.carregando = true;
      this.limparErro();
      try {
        const pagina = await MagiaService.buscar(filtro, paginacao);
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
