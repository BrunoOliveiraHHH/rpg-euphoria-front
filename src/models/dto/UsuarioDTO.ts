export class UsuarioDTO {
  id?: number;
  nome?: string;
  email?: string;
  senha?: string;
  nomeExibicao?: string;
  statusOnline?: string;
  tipoUsuario?: string;
  servidorConectado?: string;
  ativo?: boolean;
  dataCadastro?: string;
  notificacoesAtivas?: boolean;
}
