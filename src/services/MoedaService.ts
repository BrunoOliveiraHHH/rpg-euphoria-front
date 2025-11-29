import { api } from 'boot/axios';
import { encrypt } from 'boot/encrypt';
import type { ApiResponse } from 'src/models/ApiResponse';
import type { MoedaDTO } from 'src/models/dto/MoedaDTO';
import type { MoedaFilter } from 'src/models/filter/MoedaFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';

const CAMINHO_BASE = '/moedas';

export const MoedaService = {
  async listar(): Promise<MoedaDTO[]> {
    const resposta = (await api.get(CAMINHO_BASE)) as unknown as ApiResponse<MoedaDTO[]>;
    return resposta.data ?? [];
  },

  async buscarPorId(id: number): Promise<MoedaDTO> {
    const resposta = (await api.get(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<MoedaDTO>;
    if (!resposta.data) {
      throw new Error(resposta.message || 'Moeda não encontrada');
    }
    return resposta.data;
  },

  async criar(moeda: MoedaDTO): Promise<MoedaDTO> {
    const resposta = (await api.post(CAMINHO_BASE, moeda)) as unknown as ApiResponse<MoedaDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao criar moeda');
    }
    return resposta.data;
  },

  async atualizar(id: number, moeda: MoedaDTO): Promise<MoedaDTO> {
    const resposta = (await api.put(
      `${CAMINHO_BASE}/${id}`,
      moeda,
    )) as unknown as ApiResponse<MoedaDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao atualizar moeda');
    }
    return resposta.data;
  },

  async remover(id: number): Promise<void> {
    const resposta = (await api.delete(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<unknown>;
    if (!resposta.success) {
      throw new Error(resposta.message || 'Erro ao excluir moeda');
    }
  },

  async buscar(filtro: MoedaFilter, paginacao?: PageableRequest): Promise<Page<MoedaDTO>> {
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
    })) as unknown as ApiResponse<Page<MoedaDTO>>;

    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro na busca de moedas');
    }

    return resposta.data;
  },
};
