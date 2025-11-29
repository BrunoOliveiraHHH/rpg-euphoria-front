import { api } from 'boot/axios';
import { encrypt } from 'boot/encrypt';
import type { ApiResponse } from 'src/models/ApiResponse';
import type { TipoMonstroDTO } from 'src/models/dto/TipoMonstroDTO';
import type { TipoMonstroFilter } from 'src/models/filter/TipoMonstroFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';

const CAMINHO_BASE = '/tipoMonstros';

export const TipoMonstroService = {
  async listar(): Promise<TipoMonstroDTO[]> {
    const resposta = (await api.get(CAMINHO_BASE)) as unknown as ApiResponse<TipoMonstroDTO[]>;
    return resposta.data ?? [];
  },

  async buscarPorId(id: number): Promise<TipoMonstroDTO> {
    const resposta = (await api.get(
      `${CAMINHO_BASE}/${id}`,
    )) as unknown as ApiResponse<TipoMonstroDTO>;
    if (!resposta.data) {
      throw new Error(resposta.message || 'Tipo de monstro não encontrado');
    }
    return resposta.data;
  },

  async criar(tipoMonstro: TipoMonstroDTO): Promise<TipoMonstroDTO> {
    const resposta = (await api.post(
      CAMINHO_BASE,
      tipoMonstro,
    )) as unknown as ApiResponse<TipoMonstroDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao criar tipo de monstro');
    }
    return resposta.data;
  },

  async atualizar(id: number, tipoMonstro: TipoMonstroDTO): Promise<TipoMonstroDTO> {
    const resposta = (await api.put(
      `${CAMINHO_BASE}/${id}`,
      tipoMonstro,
    )) as unknown as ApiResponse<TipoMonstroDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao atualizar tipo de monstro');
    }
    return resposta.data;
  },

  async remover(id: number): Promise<void> {
    const resposta = (await api.delete(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<unknown>;
    if (!resposta.success) {
      throw new Error(resposta.message || 'Erro ao excluir tipo de monstro');
    }
  },

  async buscar(
    filtro: TipoMonstroFilter,
    paginacao?: PageableRequest,
  ): Promise<Page<TipoMonstroDTO>> {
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
    })) as unknown as ApiResponse<Page<TipoMonstroDTO>>;

    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro na busca de tipos de monstro');
    }

    return resposta.data;
  },
};
