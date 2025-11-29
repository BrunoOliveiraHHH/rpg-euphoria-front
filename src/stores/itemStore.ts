import { defineStore } from 'pinia';
import type { ItemDTO } from 'src/models/dto/ItemDTO';
import type { ItemFilter } from 'src/models/filter/ItemFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';
import { ItemService } from 'src/services/ItemService';

interface EstadoItem {
  lista: ItemDTO[];
  itemSelecionado: ItemDTO | null;
  pagina: Page<ItemDTO> | null;
  carregando: boolean;
  erro: string | null;
}

export const useItemStore = defineStore('item', {
  state: (): EstadoItem => ({
    lista: [],
    itemSelecionado: null,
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
        const items = await ItemService.listar();
        this.lista = items;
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
        const item = await ItemService.buscarPorId(id);
        this.itemSelecionado = item;
        return item;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async criarItem(item: ItemDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const novoItem = await ItemService.criar(item);
        this.lista.push(novoItem);
        return novoItem;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async atualizarItem(id: number, item: ItemDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const itemAtualizado = await ItemService.atualizar(id, item);
        const indice = this.lista.findIndex((i) => i.idItem === id);
        if (indice !== -1) {
          this.lista[indice] = itemAtualizado;
        }
        if (this.itemSelecionado?.idItem === id) {
          this.itemSelecionado = itemAtualizado;
        }
        return itemAtualizado;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async removerItem(id: number) {
      this.carregando = true;
      this.limparErro();
      try {
        await ItemService.remover(id);
        this.lista = this.lista.filter((i) => i.idItem !== id);
        if (this.itemSelecionado?.idItem === id) {
          this.itemSelecionado = null;
        }
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async buscarItems(filtro: ItemFilter, paginacao?: PageableRequest) {
      this.carregando = true;
      this.limparErro();
      try {
        const pagina = await ItemService.buscar(filtro, paginacao);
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
