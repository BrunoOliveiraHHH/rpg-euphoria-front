import { api } from 'boot/axios';
import { encrypt } from 'boot/encrypt';
import type { ApiResponse } from 'src/models/ApiResponse';
import type { ParametroDTO } from 'src/models/dto/ParametroDTO';
import type { ParametroFilter } from 'src/models/filter/ParametroFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';

const CAMINHO_BASE = '/parametros';

export const ParametroService = {
  async listar(): Promise<ParametroDTO[]> {
    const resposta = (await api.get(CAMINHO_BASE)) as unknown as ApiResponse<ParametroDTO[]>;
    return resposta.data ?? [];
  },

  async buscarPorId(id: number): Promise<ParametroDTO> {
    const resposta = (await api.get(
      `${CAMINHO_BASE}/${id}`,
    )) as unknown as ApiResponse<ParametroDTO>;
    if (!resposta.data) {
      throw new Error(resposta.message || 'Parâmetro não encontrado');
    }
    return resposta.data;
  },

  async criar(parametro: ParametroDTO): Promise<ParametroDTO> {
    const resposta = (await api.post(
      CAMINHO_BASE,
      parametro,
    )) as unknown as ApiResponse<ParametroDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao criar parâmetro');
    }
    return resposta.data;
  },

  async atualizar(id: number, parametro: ParametroDTO): Promise<ParametroDTO> {
    const resposta = (await api.put(
      `${CAMINHO_BASE}/${id}`,
      parametro,
    )) as unknown as ApiResponse<ParametroDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao atualizar parâmetro');
    }
    return resposta.data;
  },

  async remover(id: number): Promise<void> {
    const resposta = (await api.delete(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<unknown>;
    if (!resposta.success) {
      throw new Error(resposta.message || 'Erro ao excluir parâmetro');
    }
  },

  async buscar(filtro: ParametroFilter, paginacao?: PageableRequest): Promise<Page<ParametroDTO>> {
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
    })) as unknown as ApiResponse<Page<ParametroDTO>>;

    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro na busca de parâmetros');
    }

    return resposta.data;
  },
};
