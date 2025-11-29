import { api } from 'boot/axios';
import { encrypt } from 'boot/encrypt';
import type { ApiResponse } from 'src/models/ApiResponse';
import type { ArmaduraDTO } from 'src/models/dto/ArmaduraDTO';
import type { ArmaduraFilter } from 'src/models/filter/ArmaduraFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';

const CAMINHO_BASE = '/armaduras';

export const ArmaduraService = {
  async listar(): Promise<ArmaduraDTO[]> {
    const resposta = (await api.get(CAMINHO_BASE)) as unknown as ApiResponse<ArmaduraDTO[]>;
    return resposta.data ?? [];
  },

  async buscarPorId(id: number): Promise<ArmaduraDTO> {
    const resposta = (await api.get(
      `${CAMINHO_BASE}/${id}`,
    )) as unknown as ApiResponse<ArmaduraDTO>;
    if (!resposta.data) {
      throw new Error(resposta.message || 'Armadura não encontrada');
    }
    return resposta.data;
  },

  async criar(armadura: ArmaduraDTO): Promise<ArmaduraDTO> {
    const resposta = (await api.post(
      CAMINHO_BASE,
      armadura,
    )) as unknown as ApiResponse<ArmaduraDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao criar armadura');
    }
    return resposta.data;
  },

  async atualizar(id: number, armadura: ArmaduraDTO): Promise<ArmaduraDTO> {
    const resposta = (await api.put(
      `${CAMINHO_BASE}/${id}`,
      armadura,
    )) as unknown as ApiResponse<ArmaduraDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao atualizar armadura');
    }
    return resposta.data;
  },

  async remover(id: number): Promise<void> {
    const resposta = (await api.delete(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<unknown>;
    if (!resposta.success) {
      throw new Error(resposta.message || 'Erro ao excluir armadura');
    }
  },

  async buscar(filtro: ArmaduraFilter, paginacao?: PageableRequest): Promise<Page<ArmaduraDTO>> {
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
    })) as unknown as ApiResponse<Page<ArmaduraDTO>>;

    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro na busca de armaduras');
    }

    return resposta.data;
  },
};
