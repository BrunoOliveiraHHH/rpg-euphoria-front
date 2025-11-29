import { api } from 'boot/axios';
import { encrypt } from 'boot/encrypt';
import type { ApiResponse } from 'src/models/ApiResponse';
import type { MonstroDTO } from 'src/models/dto/MonstroDTO';
import type { MonstroFilter } from 'src/models/filter/MonstroFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';

const CAMINHO_BASE = '/monstros';

export const MonstroService = {
  async listar(): Promise<MonstroDTO[]> {
    const resposta = (await api.get(CAMINHO_BASE)) as unknown as ApiResponse<MonstroDTO[]>;
    return resposta.data ?? [];
  },

  async buscarPorId(id: number): Promise<MonstroDTO> {
    const resposta = (await api.get(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<MonstroDTO>;
    if (!resposta.data) {
      throw new Error(resposta.message || 'Monstro não encontrado');
    }
    return resposta.data;
  },

  async criar(monstro: MonstroDTO): Promise<MonstroDTO> {
    const resposta = (await api.post(CAMINHO_BASE, monstro)) as unknown as ApiResponse<MonstroDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao criar monstro');
    }
    return resposta.data;
  },

  async atualizar(id: number, monstro: MonstroDTO): Promise<MonstroDTO> {
    const resposta = (await api.put(
      `${CAMINHO_BASE}/${id}`,
      monstro,
    )) as unknown as ApiResponse<MonstroDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao atualizar monstro');
    }
    return resposta.data;
  },

  async remover(id: number): Promise<void> {
    const resposta = (await api.delete(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<unknown>;
    if (!resposta.success) {
      throw new Error(resposta.message || 'Erro ao excluir monstro');
    }
  },

  async buscar(filtro: MonstroFilter, paginacao?: PageableRequest): Promise<Page<MonstroDTO>> {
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
    })) as unknown as ApiResponse<Page<MonstroDTO>>;

    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro na busca de monstros');
    }

    return resposta.data;
  },
};
