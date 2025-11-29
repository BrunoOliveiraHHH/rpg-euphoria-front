import { api } from 'boot/axios';
import { encrypt } from 'boot/encrypt';
import type { ApiResponse } from 'src/models/ApiResponse';
import type { MensagensDTO } from 'src/models/dto/MensagensDTO';
import type { MensagensFilter } from 'src/models/filter/MensagensFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';

const CAMINHO_BASE = '/mensagenss';

export const MensagensService = {
  async listar(): Promise<MensagensDTO[]> {
    const resposta = (await api.get(CAMINHO_BASE)) as unknown as ApiResponse<MensagensDTO[]>;
    return resposta.data ?? [];
  },

  async buscarPorId(id: number): Promise<MensagensDTO> {
    const resposta = (await api.get(
      `${CAMINHO_BASE}/${id}`,
    )) as unknown as ApiResponse<MensagensDTO>;
    if (!resposta.data) {
      throw new Error(resposta.message || 'Mensagem não encontrada');
    }
    return resposta.data;
  },

  async criar(mensagem: MensagensDTO): Promise<MensagensDTO> {
    const resposta = (await api.post(
      CAMINHO_BASE,
      mensagem,
    )) as unknown as ApiResponse<MensagensDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao criar mensagem');
    }
    return resposta.data;
  },

  async atualizar(id: number, mensagem: MensagensDTO): Promise<MensagensDTO> {
    const resposta = (await api.put(
      `${CAMINHO_BASE}/${id}`,
      mensagem,
    )) as unknown as ApiResponse<MensagensDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao atualizar mensagem');
    }
    return resposta.data;
  },

  async remover(id: number): Promise<void> {
    const resposta = (await api.delete(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<unknown>;
    if (!resposta.success) {
      throw new Error(resposta.message || 'Erro ao excluir mensagem');
    }
  },

  async buscar(filtro: MensagensFilter, paginacao?: PageableRequest): Promise<Page<MensagensDTO>> {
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
    })) as unknown as ApiResponse<Page<MensagensDTO>>;

    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro na busca de mensagens');
    }

    return resposta.data;
  },
};
