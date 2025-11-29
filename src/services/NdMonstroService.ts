import { api } from 'boot/axios';
import { encrypt } from 'boot/encrypt';
import type { ApiResponse } from 'src/models/ApiResponse';
import type { NdMonstroDTO } from 'src/models/dto/NdMonstroDTO';
import type { NdMonstroFilter } from 'src/models/filter/NdMonstroFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';

const CAMINHO_BASE = '/ndMonstros';

export const NdMonstroService = {
  async listar(): Promise<NdMonstroDTO[]> {
    const resposta = (await api.get(CAMINHO_BASE)) as unknown as ApiResponse<NdMonstroDTO[]>;
    return resposta.data ?? [];
  },

  async buscarPorId(id: number): Promise<NdMonstroDTO> {
    const resposta = (await api.get(
      `${CAMINHO_BASE}/${id}`,
    )) as unknown as ApiResponse<NdMonstroDTO>;
    if (!resposta.data) {
      throw new Error(resposta.message || 'ND Monstro não encontrado');
    }
    return resposta.data;
  },

  async criar(ndMonstro: NdMonstroDTO): Promise<NdMonstroDTO> {
    const resposta = (await api.post(
      CAMINHO_BASE,
      ndMonstro,
    )) as unknown as ApiResponse<NdMonstroDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao criar ND monstro');
    }
    return resposta.data;
  },

  async atualizar(id: number, ndMonstro: NdMonstroDTO): Promise<NdMonstroDTO> {
    const resposta = (await api.put(
      `${CAMINHO_BASE}/${id}`,
      ndMonstro,
    )) as unknown as ApiResponse<NdMonstroDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao atualizar ND monstro');
    }
    return resposta.data;
  },

  async remover(id: number): Promise<void> {
    const resposta = (await api.delete(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<unknown>;
    if (!resposta.success) {
      throw new Error(resposta.message || 'Erro ao excluir ND monstro');
    }
  },

  async buscar(filtro: NdMonstroFilter, paginacao?: PageableRequest): Promise<Page<NdMonstroDTO>> {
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
    })) as unknown as ApiResponse<Page<NdMonstroDTO>>;

    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro na busca de ND monstros');
    }

    return resposta.data;
  },
};
