import { api } from 'boot/axios';
import { encrypt } from 'boot/encrypt';
import type { ApiResponse } from 'src/models/ApiResponse';
import type { EscolaMagiaDTO } from 'src/models/dto/EscolaMagiaDTO';
import type { EscolaMagiaFilter } from 'src/models/filter/EscolaMagiaFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';

const CAMINHO_BASE = '/escolaMagias';

export const EscolaMagiaService = {
  async listar(): Promise<EscolaMagiaDTO[]> {
    const resposta = (await api.get(CAMINHO_BASE)) as unknown as ApiResponse<EscolaMagiaDTO[]>;
    return resposta.data ?? [];
  },

  async buscarPorId(id: number): Promise<EscolaMagiaDTO> {
    const resposta = (await api.get(
      `${CAMINHO_BASE}/${id}`,
    )) as unknown as ApiResponse<EscolaMagiaDTO>;
    if (!resposta.data) {
      throw new Error(resposta.message || 'Escola de magia não encontrada');
    }
    return resposta.data;
  },

  async criar(escolaMagia: EscolaMagiaDTO): Promise<EscolaMagiaDTO> {
    const resposta = (await api.post(
      CAMINHO_BASE,
      escolaMagia,
    )) as unknown as ApiResponse<EscolaMagiaDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao criar escola de magia');
    }
    return resposta.data;
  },

  async atualizar(id: number, escolaMagia: EscolaMagiaDTO): Promise<EscolaMagiaDTO> {
    const resposta = (await api.put(
      `${CAMINHO_BASE}/${id}`,
      escolaMagia,
    )) as unknown as ApiResponse<EscolaMagiaDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao atualizar escola de magia');
    }
    return resposta.data;
  },

  async remover(id: number): Promise<void> {
    const resposta = (await api.delete(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<unknown>;
    if (!resposta.success) {
      throw new Error(resposta.message || 'Erro ao excluir escola de magia');
    }
  },

  async buscar(
    filtro: EscolaMagiaFilter,
    paginacao?: PageableRequest,
  ): Promise<Page<EscolaMagiaDTO>> {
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
    })) as unknown as ApiResponse<Page<EscolaMagiaDTO>>;

    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro na busca de escolas de magia');
    }

    return resposta.data;
  },
};
