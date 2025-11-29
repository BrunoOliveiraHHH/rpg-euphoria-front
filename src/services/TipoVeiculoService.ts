import { api } from 'boot/axios';
import { encrypt } from 'boot/encrypt';
import type { ApiResponse } from 'src/models/ApiResponse';
import type { TipoVeiculoDTO } from 'src/models/dto/TipoVeiculoDTO';
import type { TipoVeiculoFilter } from 'src/models/filter/TipoVeiculoFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';

const CAMINHO_BASE = '/tipoVeiculos';

export const TipoVeiculoService = {
  async listar(): Promise<TipoVeiculoDTO[]> {
    const resposta = (await api.get(CAMINHO_BASE)) as unknown as ApiResponse<TipoVeiculoDTO[]>;
    return resposta.data ?? [];
  },

  async buscarPorId(id: number): Promise<TipoVeiculoDTO> {
    const resposta = (await api.get(
      `${CAMINHO_BASE}/${id}`,
    )) as unknown as ApiResponse<TipoVeiculoDTO>;
    if (!resposta.data) {
      throw new Error(resposta.message || 'Tipo de veículo não encontrado');
    }
    return resposta.data;
  },

  async criar(tipoVeiculo: TipoVeiculoDTO): Promise<TipoVeiculoDTO> {
    const resposta = (await api.post(
      CAMINHO_BASE,
      tipoVeiculo,
    )) as unknown as ApiResponse<TipoVeiculoDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao criar tipo de veículo');
    }
    return resposta.data;
  },

  async atualizar(id: number, tipoVeiculo: TipoVeiculoDTO): Promise<TipoVeiculoDTO> {
    const resposta = (await api.put(
      `${CAMINHO_BASE}/${id}`,
      tipoVeiculo,
    )) as unknown as ApiResponse<TipoVeiculoDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao atualizar tipo de veículo');
    }
    return resposta.data;
  },

  async remover(id: number): Promise<void> {
    const resposta = (await api.delete(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<unknown>;
    if (!resposta.success) {
      throw new Error(resposta.message || 'Erro ao excluir tipo de veículo');
    }
  },

  async buscar(
    filtro: TipoVeiculoFilter,
    paginacao?: PageableRequest,
  ): Promise<Page<TipoVeiculoDTO>> {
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
    })) as unknown as ApiResponse<Page<TipoVeiculoDTO>>;

    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro na busca de tipos de veículo');
    }

    return resposta.data;
  },
};
