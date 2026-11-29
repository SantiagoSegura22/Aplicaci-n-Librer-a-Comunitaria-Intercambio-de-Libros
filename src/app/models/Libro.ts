export interface Libro{
    id: number;
    titulo: string;
    autor: string;
    descripcion: string;
    categoriaId: number;
    areaTematicaId: number;
    imagen: string;
    tipoPublicacion: string;
    precio: number;
    estadoFisico: string;
    usuarioId: number;
    disponibilidad: string;
    fechaPublicacion: string;
}