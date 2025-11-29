import type { UsuarioDTO } from './dto/UsuarioDTO';

export class JwtResponseDTO {
  nome?: string;
  token?: string;
  email?: string;
  usuario?: UsuarioDTO;
}
