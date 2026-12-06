import { API_URL } from './api.config';
import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { Usuario } from "../models/Usuario";
import { Libro } from "../models/Libro";
import { Solicitud } from "../models/Solicitud";

@Injectable({providedIn: 'root'})
export class SolicitudService {
    private http = inject(HttpClient);
    private readonly urlSolicitudes = `${API_URL}/solicitudes`;
    private readonly urlLibros = `${API_URL}/libros`;
    private readonly urlUsuarios = `${API_URL}/usuarios`;

    getSolicitudes(): Observable<Solicitud[]>{
        return this.http.get<Solicitud[]>(this.urlSolicitudes);

    }

    getSolicitud(id: number): Observable<Solicitud>{
        return this.http.get<Solicitud>(`${this.urlSolicitudes}/${id}`);
    }

    crearSolicitud(solicitud: Solicitud): Observable<Solicitud>{
        return this.http.post<Solicitud>(this.urlSolicitudes, solicitud);
    }

    actualizarSolicitud(id: number | string, solicitud: Solicitud): Observable<Solicitud> {
        return this.http.put<Solicitud>(`${this.urlSolicitudes}/${id}`, solicitud);
    }

    eliminarSolicitud(id: number | string): Observable<void> {
        return this.http.delete<void>(`${this.urlSolicitudes}/${id}`);
    }

    getLibros(): Observable<Libro[]> {
        return this.http.get<Libro[]>(this.urlLibros);
    }

    getusuarios(): Observable<Usuario[]>{
        return this.http.get<Usuario[]>(this.urlUsuarios);
    }
}

