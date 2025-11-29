import { api } from 'boot/axios';
import { encrypt } from 'boot/encrypt';
import type { ApiResponse } from 'src/models/ApiResponse';
import type { TipoArmaduraDTO } from 'src/models/dto/TipoArmaduraDTO';
import type { TipoArmaduraFilter } from 'src/models/filter/TipoArmaduraFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';

const CAMINHO_BASE = '/tipoArmaduras';

export const TipoArmaduraService = {
  async listar(): Promise<TipoArmaduraDTO[]> {
    const resposta = (await api.get(CAMINHO_BASE)) as unknown as ApiResponse<TipoArmaduraDTO[]>;
    return resposta.data ?? [];
  },

  async buscarPorId(id: number): Promise<TipoArmaduraDTO> {
    const resposta = (await api.get(
      `${CAMINHO_BASE}/${id}`,
    )) as unknown as ApiResponse<TipoArmaduraDTO>;
    if (!resposta.data) {
      throw new Error(resposta.message || 'Tipo de armadura não encontrado');
    }
    return resposta.data;
  },

  async criar(tipoArmadura: TipoArmaduraDTO): Promise<TipoArmaduraDTO> {
    const resposta = (await api.post(
      CAMINHO_BASE,
      tipoArmadura,
    )) as unknown as ApiResponse<TipoArmaduraDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao criar tipo de armadura');
    }
    return resposta.data;
  },

  async atualizar(id: number, tipoArmadura: TipoArmaduraDTO): Promise<TipoArmaduraDTO> {
    const resposta = (await api.put(
      `${CAMINHO_BASE}/${id}`,
      tipoArmadura,
    )) as unknown as ApiResponse<TipoArmaduraDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao atualizar tipo de armadura');
    }
    return resposta.data;
  },

  async remover(id: number): Promise<void> {
    const resposta = (await api.delete(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<unknown>;
    if (!resposta.success) {
      throw new Error(resposta.message || 'Erro ao excluir tipo de armadura');
    }
  },

  async buscar(
    filtro: TipoArmaduraFilter,
    paginacao?: PageableRequest,
  ): Promise<Page<TipoArmaduraDTO>> {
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
    })) as unknown as ApiResponse<Page<TipoArmaduraDTO>>;

    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro na busca de tipos de armadura');
    }

    return resposta.data;
  },
};
