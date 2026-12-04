export type TipoSolicitud = 'Compra' | 'Donación' | 'Intercambio';
export type EstadoSolicitud = 'Pendiente' | 'Aceptada' | 'Rechazada' | 'Cancelada' | 'Entregada';

export interface Solicitud{
    id?: number;
    libroId: number;
    usuarioSolicitanteId: number;
    usuarioPropietarioId: number;
    tipoSolicitud: TipoSolicitud;
    mensaje: string;
    estado: EstadoSolicitud;
    fechaSolicitud: string;
}