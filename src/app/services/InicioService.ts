import { API_URL } from './api.config';
import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { Libro } from "../models/Libro";


@Injectable({
    providedIn: 'root',
})

export class InicioService {
    private LibreriaInicioUrl = `${API_URL}/libros`

    constructor(private http: HttpClient) { }

    

    getLibros(): Observable<Libro[]> {
        return this.http.get<Libro[]>(this.LibreriaInicioUrl);
    }
    
    addLibro(libro: Omit<Libro, 'id'>): Observable<Libro> {
        return this.http.post<Libro>(this.LibreriaInicioUrl, libro);
    }

    updateLibro(libro: Libro): Observable<Libro> {
        return this.http.put<Libro>(`${this.LibreriaInicioUrl}/${libro.id}`, libro);
    }

    deleteLibro(id: number): Observable<void> {
        return this.http.delete<void>(`${this.LibreriaInicioUrl}/${id}`);
    }
    
}   