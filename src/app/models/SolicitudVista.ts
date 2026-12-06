import { Libro } from "./Libro";
import { Solicitud } from "./Solicitud";
import { Usuario } from "./Usuario";

export interface SolicitudVista extends Solicitud{
    id: number | string;
    libro: Libro;
    solicitante: Usuario;
    propietario: Usuario;

}