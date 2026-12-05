export interface Resena {
  id?: number | string;
  libroId: number;
  usuarioId: number;
  calificacion: number;
  titulo: string;
  comentario: string;
  fecha: string;
}
