import { defineStore } from 'pinia';
import type { ArmaduraDTO } from 'src/models/dto/ArmaduraDTO';
import type { ArmaduraFilter } from 'src/models/filter/ArmaduraFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';
import { ArmaduraService } from 'src/services/ArmaduraService';

interface EstadoArmadura {
  lista: ArmaduraDTO[];
  armaduraSelecionada: ArmaduraDTO | null;
  pagina: Page<ArmaduraDTO> | null;
  carregando: boolean;
  erro: string | null;
}

export const useArmaduraStore = defineStore('armadura', {
  state: (): EstadoArmadura => ({
    lista: [],
    armaduraSelecionada: null,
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
        const armaduras = await ArmaduraService.listar();
        this.lista = armaduras;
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
        const armadura = await ArmaduraService.buscarPorId(id);
        this.armaduraSelecionada = armadura;
        return armadura;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async criarArmadura(armadura: ArmaduraDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const novaArmadura = await ArmaduraService.criar(armadura);
        this.lista.push(novaArmadura);
        return novaArmadura;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async atualizarArmadura(id: number, armadura: ArmaduraDTO) {
      this.carregando = true;
      this.limparErro();
      try {
        const armaduraAtualizada = await ArmaduraService.atualizar(id, armadura);
        const indice = this.lista.findIndex((a) => a.idArmadura === id);
        if (indice !== -1) {
          this.lista[indice] = armaduraAtualizada;
        }
        if (this.armaduraSelecionada?.idArmadura === id) {
          this.armaduraSelecionada = armaduraAtualizada;
        }
        return armaduraAtualizada;
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async removerArmadura(id: number) {
      this.carregando = true;
      this.limparErro();
      try {
        await ArmaduraService.remover(id);
        this.lista = this.lista.filter((a) => a.idArmadura !== id);
        if (this.armaduraSelecionada?.idArmadura === id) {
          this.armaduraSelecionada = null;
        }
      } catch (erro) {
        this.definirErro(erro);
        throw erro;
      } finally {
        this.carregando = false;
      }
    },

    async buscarArmaduras(filtro: ArmaduraFilter, paginacao?: PageableRequest) {
      this.carregando = true;
      this.limparErro();
      try {
        const pagina = await ArmaduraService.buscar(filtro, paginacao);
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
