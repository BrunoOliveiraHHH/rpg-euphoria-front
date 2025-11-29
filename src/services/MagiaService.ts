import { api } from 'boot/axios';
import { encrypt } from 'boot/encrypt';
import type { ApiResponse } from 'src/models/ApiResponse';
import type { MagiaDTO } from 'src/models/dto/MagiaDTO';
import type { MagiaFilter } from 'src/models/filter/MagiaFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';

const CAMINHO_BASE = '/magias';

export const MagiaService = {
  async listar(): Promise<MagiaDTO[]> {
    const resposta = (await api.get(CAMINHO_BASE)) as unknown as ApiResponse<MagiaDTO[]>;
    return resposta.data ?? [];
  },

  async buscarPorId(id: number): Promise<MagiaDTO> {
    const resposta = (await api.get(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<MagiaDTO>;
    if (!resposta.data) {
      throw new Error(resposta.message || 'Magia não encontrada');
    }
    return resposta.data;
  },

  async criar(magia: MagiaDTO): Promise<MagiaDTO> {
    const resposta = (await api.post(CAMINHO_BASE, magia)) as unknown as ApiResponse<MagiaDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao criar magia');
    }
    return resposta.data;
  },

  async atualizar(id: number, magia: MagiaDTO): Promise<MagiaDTO> {
    const resposta = (await api.put(
      `${CAMINHO_BASE}/${id}`,
      magia,
    )) as unknown as ApiResponse<MagiaDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao atualizar magia');
    }
    return resposta.data;
  },

  async remover(id: number): Promise<void> {
    const resposta = (await api.delete(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<unknown>;
    if (!resposta.success) {
      throw new Error(resposta.message || 'Erro ao excluir magia');
    }
  },

  async buscar(filtro: MagiaFilter, paginacao?: PageableRequest): Promise<Page<MagiaDTO>> {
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
    })) as unknown as ApiResponse<Page<MagiaDTO>>;

    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro na busca de magias');
    }

    return resposta.data;
  },
};
