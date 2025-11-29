import { defineStore } from 'pinia';
import type { ParametroDTO } from 'src/models/dto/ParametroDTO';
import type { ParametroFilter } from 'src/models/filter/ParametroFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';
import { ParametroService } from 'src/services/ParametroService';

interface EstadoParametro {
  lista: ParametroDTO[];
  parametroSelecionado: ParametroDTO | null;
  pagina: Page<ParametroDTO> | null;
  carregando: boolean;
  erro: string | null;
}

export const useParametroStore = defineStore('parametro', {
  state: (): EstadoParametro => ({
    lista: [],
    parametroSelecionado: null,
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
        const parametros = await ParametroService.listar();
        this.lista = parametros;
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
        const parametro = await ParametroService.buscarPorId(id);
        this.parametroSelecionado = parametro;
        return parametro;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async criarParametro(parametro: ParametroDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const novoParametro = await ParametroService.criar(parametro);
        this.lista.push(novoParametro);
        return novoParametro;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async atualizarParametro(id: number, parametro: ParametroDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const parametroAtualizado = await ParametroService.atualizar(id, parametro);
        const indice = this.lista.findIndex((p) => p.idParametro === id);
        if (indice !== -1) {
          this.lista[indice] = parametroAtualizado;
        }
        if (this.parametroSelecionado?.idParametro === id) {
          this.parametroSelecionado = parametroAtualizado;
        }
        return parametroAtualizado;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async removerParametro(id: number) {
      this.carregando = true;
      this.limparErro();
      try {
        await ParametroService.remover(id);
        this.lista = this.lista.filter((p) => p.idParametro !== id);
        if (this.parametroSelecionado?.idParametro === id) {
          this.parametroSelecionado = null;
        }
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async buscarParametros(filtro: ParametroFilter, paginacao?: PageableRequest) {
      this.carregando = true;
      this.limparErro();
      try {
        const pagina = await ParametroService.buscar(filtro, paginacao);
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
