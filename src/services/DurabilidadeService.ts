import { api } from 'boot/axios';
import { encrypt } from 'boot/encrypt';
import type { ApiResponse } from 'src/models/ApiResponse';
import type { DurabilidadeDTO } from 'src/models/dto/DurabilidadeDTO';
import type { DurabilidadeFilter } from 'src/models/filter/DurabilidadeFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';

const CAMINHO_BASE = '/durabilidades';

export const DurabilidadeService = {
  async listar(): Promise<DurabilidadeDTO[]> {
    const resposta = (await api.get(CAMINHO_BASE)) as unknown as ApiResponse<DurabilidadeDTO[]>;
    return resposta.data ?? [];
  },

  async buscarPorId(id: number): Promise<DurabilidadeDTO> {
    const resposta = (await api.get(
      `${CAMINHO_BASE}/${id}`,
    )) as unknown as ApiResponse<DurabilidadeDTO>;
    if (!resposta.data) {
      throw new Error(resposta.message || 'Durabilidade não encontrada');
    }
    return resposta.data;
  },

  async criar(durabilidade: DurabilidadeDTO): Promise<DurabilidadeDTO> {
    const resposta = (await api.post(
      CAMINHO_BASE,
      durabilidade,
    )) as unknown as ApiResponse<DurabilidadeDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao criar durabilidade');
    }
    return resposta.data;
  },

  async atualizar(id: number, durabilidade: DurabilidadeDTO): Promise<DurabilidadeDTO> {
    const resposta = (await api.put(
      `${CAMINHO_BASE}/${id}`,
      durabilidade,
    )) as unknown as ApiResponse<DurabilidadeDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao atualizar durabilidade');
    }
    return resposta.data;
  },

  async remover(id: number): Promise<void> {
    const resposta = (await api.delete(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<unknown>;
    if (!resposta.success) {
      throw new Error(resposta.message || 'Erro ao excluir durabilidade');
    }
  },

  async buscar(
    filtro: DurabilidadeFilter,
    paginacao?: PageableRequest,
  ): Promise<Page<DurabilidadeDTO>> {
    const filtroCriptografado = encrypt(filtro) as { data: string; iv: string };

    const parametros: Record<string, unknown> = {
      filterData: filtroCriptografado.data,
      filterIv: filtroCriptografado.iv,
    };

    if (paginacao?.page !== undefined) parametros.page = paginacao.page;
    if (paginacao?.size !== undefined) parametros.size = paginacao.size;
    if (paginacao?.sort !== undefined) parametros.sort = paginacao.sort;

    const resposta = (await api.get(`${CAMINHO_BASE}/search`, {
      params: parametros,
    })) as unknown as ApiResponse<Page<DurabilidadeDTO>>;

    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro na busca de durabilidades');
    }

    return resposta.data;
  },
};
