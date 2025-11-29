import { api } from 'boot/axios';
import { encrypt } from 'boot/encrypt';
import type { ApiResponse } from 'src/models/ApiResponse';
import type { ItemDTO } from 'src/models/dto/ItemDTO';
import type { ItemFilter } from 'src/models/filter/ItemFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';

const CAMINHO_BASE = '/items';

export const ItemService = {
  async listar(): Promise<ItemDTO[]> {
    const resposta = (await api.get(CAMINHO_BASE)) as unknown as ApiResponse<ItemDTO[]>;
    return resposta.data ?? [];
  },

  async buscarPorId(id: number): Promise<ItemDTO> {
    const resposta = (await api.get(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<ItemDTO>;
    if (!resposta.data) {
      throw new Error(resposta.message || 'Item não encontrado');
    }
    return resposta.data;
  },

  async criar(item: ItemDTO): Promise<ItemDTO> {
    const resposta = (await api.post(CAMINHO_BASE, item)) as unknown as ApiResponse<ItemDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao criar item');
    }
    return resposta.data;
  },

  async atualizar(id: number, item: ItemDTO): Promise<ItemDTO> {
    const resposta = (await api.put(
      `${CAMINHO_BASE}/${id}`,
      item,
    )) as unknown as ApiResponse<ItemDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao atualizar item');
    }
    return resposta.data;
  },

  async remover(id: number): Promise<void> {
    const resposta = (await api.delete(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<unknown>;
    if (!resposta.success) {
      throw new Error(resposta.message || 'Erro ao excluir item');
    }
  },

  async buscar(filtro: ItemFilter, paginacao?: PageableRequest): Promise<Page<ItemDTO>> {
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
    })) as unknown as ApiResponse<Page<ItemDTO>>;

    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro na busca de items');
    }

    return resposta.data;
  },
};
