import { defineStore } from 'pinia';
import type { EscolaMagiaDTO } from 'src/models/dto/EscolaMagiaDTO';
import type { EscolaMagiaFilter } from 'src/models/filter/EscolaMagiaFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';
import { EscolaMagiaService } from 'src/services/EscolaMagiaService';

interface EstadoEscolaMagia {
  lista: EscolaMagiaDTO[];
  escolaMagiaSelecionada: EscolaMagiaDTO | null;
  pagina: Page<EscolaMagiaDTO> | null;
  carregando: boolean;
  erro: string | null;
}

export const useEscolaMagiaStore = defineStore('escolaMagia', {
  state: (): EstadoEscolaMagia => ({
    lista: [],
    escolaMagiaSelecionada: null,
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
        const escolasMagia = await EscolaMagiaService.listar();
        this.lista = escolasMagia;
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
        const escolaMagia = await EscolaMagiaService.buscarPorId(id);
        this.escolaMagiaSelecionada = escolaMagia;
        return escolaMagia;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async criarEscolaMagia(escolaMagia: EscolaMagiaDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const novaEscolaMagia = await EscolaMagiaService.criar(escolaMagia);
        this.lista.push(novaEscolaMagia);
        return novaEscolaMagia;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async atualizarEscolaMagia(id: number, escolaMagia: EscolaMagiaDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const escolaMagiaAtualizada = await EscolaMagiaService.atualizar(id, escolaMagia);
        const indice = this.lista.findIndex((e) => e.idEscola === id);
        if (indice !== -1) {
          this.lista[indice] = escolaMagiaAtualizada;
        }
        if (this.escolaMagiaSelecionada?.idEscola === id) {
          this.escolaMagiaSelecionada = escolaMagiaAtualizada;
        }
        return escolaMagiaAtualizada;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async removerEscolaMagia(id: number) {
      this.carregando = true;
      this.limparErro();
      try {
        await EscolaMagiaService.remover(id);
        this.lista = this.lista.filter((e) => e.idEscola !== id);
        if (this.escolaMagiaSelecionada?.idEscola === id) {
          this.escolaMagiaSelecionada = null;
        }
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async buscarEscolasMagia(filtro: EscolaMagiaFilter, paginacao?: PageableRequest) {
      this.carregando = true;
      this.limparErro();
      try {
        const pagina = await EscolaMagiaService.buscar(filtro, paginacao);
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
