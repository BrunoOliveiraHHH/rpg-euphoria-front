import { api } from 'boot/axios';
import { encrypt } from 'boot/encrypt';
import type { ApiResponse } from 'src/models/ApiResponse';
import type { UsuarioDTO } from 'src/models/dto/UsuarioDTO';
import type { UsuarioFilter } from 'src/models/filter/UsuarioFilter';
import type { Page } from 'src/models/Page';
import type { PageableRequest } from 'src/models/PageableRequest';

const CAMINHO_BASE = '/usuarios';

export const UsuarioService = {
  async listar(): Promise<UsuarioDTO[]> {
    const resposta = (await api.get(CAMINHO_BASE)) as unknown as ApiResponse<UsuarioDTO[]>;
    return resposta.data ?? [];
  },

  async buscarPorId(id: number): Promise<UsuarioDTO> {
    const resposta = (await api.get(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<UsuarioDTO>;
    if (!resposta.data) {
      throw new Error(resposta.message || 'Usuário não encontrado');
    }
    return resposta.data;
  },

  async criar(usuario: UsuarioDTO): Promise<UsuarioDTO> {
    const resposta = (await api.post(CAMINHO_BASE, usuario)) as unknown as ApiResponse<UsuarioDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao criar usuário');
    }
    return resposta.data;
  },

  async atualizar(id: number, usuario: UsuarioDTO): Promise<UsuarioDTO> {
    const resposta = (await api.put(
      `${CAMINHO_BASE}/${id}`,
      usuario,
    )) as unknown as ApiResponse<UsuarioDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao atualizar usuário');
    }
    return resposta.data;
  },

  async remover(id: number): Promise<void> {
    const resposta = (await api.delete(`${CAMINHO_BASE}/${id}`)) as unknown as ApiResponse<unknown>;
    if (!resposta.success) {
      throw new Error(resposta.message || 'Erro ao excluir usuário');
    }
  },

  async buscar(filtro: UsuarioFilter, paginacao?: PageableRequest): Promise<Page<UsuarioDTO>> {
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
    })) as unknown as ApiResponse<Page<UsuarioDTO>>;

    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro na busca de usuários');
    }

    return resposta.data;
  },

  async buscarPorStatusOnline(statusOnline: string): Promise<UsuarioDTO[]> {
    const resposta = (await api.get(
      `${CAMINHO_BASE}/status/${statusOnline}`,
    )) as unknown as ApiResponse<UsuarioDTO[]>;
    return resposta.data ?? [];
  },

  async buscarPorTipoUsuario(tipoUsuario: string): Promise<UsuarioDTO[]> {
    const resposta = (await api.get(
      `${CAMINHO_BASE}/tipo/${tipoUsuario}`,
    )) as unknown as ApiResponse<UsuarioDTO[]>;
    return resposta.data ?? [];
  },

  async ativar(id: number): Promise<UsuarioDTO> {
    const resposta = (await api.post(
      `${CAMINHO_BASE}/${id}/ativar`,
    )) as unknown as ApiResponse<UsuarioDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao ativar usuário');
    }
    return resposta.data;
  },

  async desativar(id: number): Promise<UsuarioDTO> {
    const resposta = (await api.post(
      `${CAMINHO_BASE}/${id}/desativar`,
    )) as unknown as ApiResponse<UsuarioDTO>;
    if (!resposta.success || !resposta.data) {
      throw new Error(resposta.message || 'Erro ao desativar usuário');
    }
    return resposta.data;
  },

  async verificarNome(nome: string): Promise<boolean> {
    const resposta = (await api.get(
      `${CAMINHO_BASE}/verificar/nome/${encodeURIComponent(nome)}`,
    )) as unknown as ApiResponse<boolean>;
    return (resposta.data as boolean) ?? false;
  },

  async verificarEmail(email: string): Promise<boolean> {
    const resposta = (await api.get(
      `${CAMINHO_BASE}/verificar/email/${encodeURIComponent(email)}`,
    )) as unknown as ApiResponse<boolean>;
    return (resposta.data as boolean) ?? false;
  },
};
