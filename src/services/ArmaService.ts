import { api } from 'boot/axios';
import { encrypt } from 'boot/encrypt';
import type { ApiResponse } from 'src/models/ApiResponse';
import type { ArmaDTO } from 'src/models/dto/ArmaDTO';
import type { ArmaFilter } from 'src/models/filter/ArmaFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';

const CAMINHO_BASE = '/armas';

export const ArmaService = {
  async listar(): Promise<ArmaDTO[]> {
    const resposta = (await api.get(CAMINHO_BASE)) as unknown as ApiResponse<ArmaDTO[]>;
    return resposta.data ?? [];
  },

  async buscarPorId(id: number): Promise<ArmaDTO> {
    const resposta = (await api.get(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<ArmaDTO>;
    if (!resposta.data) {
      throw new Error(resposta.message || 'Arma não encontrada');
    }
    return resposta.data;
  },

  async criar(arma: ArmaDTO): Promise<ArmaDTO> {
    const resposta = (await api.post(CAMINHO_BASE, arma)) as unknown as ApiResponse<ArmaDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao criar arma');
    }
    return resposta.data;
  },

  async atualizar(id: number, arma: ArmaDTO): Promise<ArmaDTO> {
    const resposta = (await api.put(
      `${CAMINHO_BASE}/${id}`,
      arma,
    )) as unknown as ApiResponse<ArmaDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao atualizar arma');
    }
    return resposta.data;
  },

  async remover(id: number): Promise<void> {
    const resposta = (await api.delete(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<unknown>;
    if (!resposta.success) {
      throw new Error(resposta.message || 'Erro ao excluir arma');
    }
  },

  async buscar(filtro: ArmaFilter, paginacao?: PageableRequest): Promise<Page<ArmaDTO>> {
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
    })) as unknown as ApiResponse<Page<ArmaDTO>>;

    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro na busca de armas');
    }

    return resposta.data;
  },
};
