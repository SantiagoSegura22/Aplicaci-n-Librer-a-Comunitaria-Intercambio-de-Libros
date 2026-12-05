export interface ValoracionUsuario {
  id?: number | string;
  usuarioEvaluadoId: number;
  usuarioEvaluadorId: number;
  calificacion: number;
  comentario: string;
  tipoExperiencia: string;
  fecha: string;
}