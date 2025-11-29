import { api } from 'boot/axios';
import { encrypt } from 'boot/encrypt';
import type { ApiResponse } from 'src/models/ApiResponse';
import type { VeiculoDTO } from 'src/models/dto/VeiculoDTO';
import type { VeiculoFilter } from 'src/models/filter/VeiculoFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';

const CAMINHO_BASE = '/veiculos';

export const VeiculoService = {
  async listar(): Promise<VeiculoDTO[]> {
    const resposta = (await api.get(CAMINHO_BASE)) as unknown as ApiResponse<VeiculoDTO[]>;
    return resposta.data ?? [];
  },

  async buscarPorId(id: number): Promise<VeiculoDTO> {
    const resposta = (await api.get(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<VeiculoDTO>;
    if (!resposta.data) {
      throw new Error(resposta.message || 'Veículo não encontrado');
    }
    return resposta.data;
  },

  async criar(veiculo: VeiculoDTO): Promise<VeiculoDTO> {
    const resposta = (await api.post(CAMINHO_BASE, veiculo)) as unknown as ApiResponse<VeiculoDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao criar veículo');
    }
    return resposta.data;
  },

  async atualizar(id: number, veiculo: VeiculoDTO): Promise<VeiculoDTO> {
    const resposta = (await api.put(
      `${CAMINHO_BASE}/${id}`,
      veiculo,
    )) as unknown as ApiResponse<VeiculoDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao atualizar veículo');
    }
    return resposta.data;
  },

  async remover(id: number): Promise<void> {
    const resposta = (await api.delete(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<unknown>;
    if (!resposta.success) {
      throw new Error(resposta.message || 'Erro ao excluir veículo');
    }
  },

  async buscar(filtro: VeiculoFilter, paginacao?: PageableRequest): Promise<Page<VeiculoDTO>> {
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
    })) as unknown as ApiResponse<Page<VeiculoDTO>>;

    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro na busca de veículos');
    }

    return resposta.data;
  },
};
