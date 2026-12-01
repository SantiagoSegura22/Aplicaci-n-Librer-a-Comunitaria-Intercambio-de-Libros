import { Usuario } from './Usuario';

export interface UsuarioReputacion extends Usuario {
  promedio: number;
  totalValoraciones: number;
}