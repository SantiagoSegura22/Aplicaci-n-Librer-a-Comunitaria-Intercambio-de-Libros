export interface ValoracionUsuario {
  id?: number;
  usuarioEvaluadoId: number;
  usuarioEvaluadorId: number;
  calificacion: number;
  comentario: string;
  tipoExperiencia: string;
  fecha: string;
}