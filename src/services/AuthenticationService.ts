import { api } from 'boot/axios';
import type { UsuarioAutenticacaoDTO } from 'src/models/UsuarioAutenticacaoDTO';
import type { JwtResponseDTO } from 'src/models/JwtResponseDTO';

const CAMINHO_BASE = '/auth';

export const AuthenticationService = {
  async login(credenciais: UsuarioAutenticacaoDTO): Promise<JwtResponseDTO> {
    const resposta = await api.post(`${CAMINHO_BASE}/login`, credenciais);

    if (resposta.status !== 200) {
      throw new Error('Usuário ou senha inválidos');
    }

    return resposta.data as JwtResponseDTO;
  },
};
