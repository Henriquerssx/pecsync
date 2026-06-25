// Serviço de Autenticação - Lógica de Negócio
import crypto from 'crypto';
import { UsuarioRepository } from '../repositories/usuario.repository.js';
import { NivelUsuarioNome, NovoUsuario, Retiro, Usuario } from '../models/usuario.model.js';

// Níveis de usuário permitidos
const niveisPermitidos: NivelUsuarioNome[] = ['capataz', 'supervisor', 'gerente', 'infraestrutura'];
// Níveis com credencial e senha (não anônimos)
const niveisComCredencial: NivelUsuarioNome[] = ['supervisor', 'gerente', 'infraestrutura'];

// Classe AutenticacaoService
export class AutenticacaoService {
  // Injeção de dependência do repositório
  constructor(private readonly usuarioRepository: UsuarioRepository) {}

  // Valida formato e comprimento de credencial
  private validarCredencial(credencial: string): void {
    if (!credencial || !credencial.trim()) {
      throw new Error('Credencial e obrigatoria');
    }

    if (credencial.trim().length > 60) {
      throw new Error('Credencial deve ter no maximo 60 caracteres');
    }
  }

  // Valida comprimento mínimo de senha
  private validarSenha(senha: string): void {
    if (!senha || senha.length < 8) {
      throw new Error('Senha deve ter no minimo 8 caracteres');
    }
  }

  // Valida se nível é permitido no sistema
  private validarNivel(nivel: string): asserts nivel is NivelUsuarioNome {
    if (!niveisPermitidos.includes(nivel as NivelUsuarioNome)) {
      throw new Error(`Nivel deve ser um dos: ${niveisPermitidos.join(', ')}`);
    }
  }

  // Gera hash SHA-256 de uma senha
  private gerarHashSenha(senha: string): string {
    return crypto.createHash('sha256').update(senha).digest('hex');
  }

  // Verifica se a senha corresponde ao hash armazenado
  private verificarSenha(senha: string, senhaArmazenada: string | null): boolean {
    if (!senhaArmazenada) {
      return false;
    }

    return this.gerarHashSenha(senha) === senhaArmazenada || senha === senhaArmazenada;
  }

  // Cadastra um novo usuário no sistema
  async cadastrarUsuario(
    nome: string,
    nivel: string,
    credencial?: string | null,
    senha?: string | null,
    retiroId?: string | null,
  ): Promise<Usuario> {
    if (!nome || !nome.trim()) {
      throw new Error('Nome e obrigatorio');
    }

    this.validarNivel(nivel);

    if (nivel === 'capataz') {
      if (!retiroId) {
        throw new Error('Capataz precisa estar vinculado a um retiro');
      }
      if (credencial || senha) {
        throw new Error('Somente gerente, supervisor e infraestrutura podem possuir credenciais');
      }
    } else {
      this.validarCredencial(credencial ?? '');
      this.validarSenha(senha ?? '');

      const usuarioExistente = await this.usuarioRepository.findByCredencial((credencial as string).trim());
      if (usuarioExistente) {
        throw new Error('Credencial ja cadastrada');
      }
    }

    const novoUsuario: NovoUsuario = {
      nome: nome.trim(),
      nivel,
      retiro_id: retiroId ?? null,
      credencial: niveisComCredencial.includes(nivel) ? (credencial as string).trim() : null,
      senha_hash: niveisComCredencial.includes(nivel) ? this.gerarHashSenha(senha as string) : null,
      ativo: true,
    };

    return this.usuarioRepository.create(novoUsuario);
  }

  // Autentica um capataz por nome (sem credencial)
  async autenticarCapataz(nome: string): Promise<Usuario> {
  if (!nome || !nome.trim()) {
    throw new Error('Nome e obrigatorio');
  }

  const usuario = await this.usuarioRepository.findByNomeECapataz(nome.trim());
  if (!usuario) {
    throw new Error('Capataz nao encontrado');
  }

  if (!usuario.ativo) {
    throw new Error('Usuario inativo');
  }

  return usuario;
}

  // Autentica um usuário por credencial e senha
  async autenticar(credencial: string, senha: string): Promise<Usuario> {
    this.validarCredencial(credencial);

    if (!senha) {
      throw new Error('Senha e obrigatoria');
    }

    const usuario = await this.usuarioRepository.findByCredencial(credencial.trim());
    if (!usuario) {
      throw new Error('Credencial ou senha incorretas');
    }

    if (!usuario.ativo) {
      throw new Error('Usuario inativo');
    }

    if (!niveisComCredencial.includes(usuario.nivel.nome)) {
      throw new Error('Usuario sem acesso por credencial');
    }

    if (!this.verificarSenha(senha, usuario.senha_hash)) {
      throw new Error('Credencial ou senha incorretas');
    }

    return usuario;
  }

  // Valida token JWT (não implementado ainda)
  async buscarUsuarioAtivoPorId(id: string): Promise<Usuario> {
    const usuario = await this.usuarioRepository.findById(id);

    if (!usuario) {
      throw new Error('Usuario nao encontrado');
    }

    if (!usuario.ativo) {
      throw new Error('Usuario inativo');
    }

    return usuario;
  }

  async validarToken(_token: string): Promise<Usuario> {
    throw new Error('Token invalido');
  }

  async listarUsuariosOperacionais(nivel?: string): Promise<Usuario[]> {
    if (nivel !== undefined) {
      this.validarNivel(nivel);
      return this.usuarioRepository.findByNiveis([nivel]);
    }

    return this.usuarioRepository.findByNiveis(['capataz', 'infraestrutura']);
  }

  async listarRetirosAtivos(): Promise<Retiro[]> {
    return this.usuarioRepository.findRetirosAtivos();
  }
}
