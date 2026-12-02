import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Usuario } from '../models/Usuario';
import { ValoracionUsuario } from '../models/ValoracionUsuario';
import { Libro } from '../models/Libro';

@Injectable({
  providedIn: 'root',
})
export class ComunidadService {
  private http = inject(HttpClient);
  private urlUsuarios = 'http://localhost:3000/usuarios';
  private urlValoraciones = 'http://localhost:3000/valoraciones';
  private urlLibros = 'http://localhost:3000/libros';

    // Usuario "logueado" (simulado): Marvin Castro
  readonly usuarioActualId = 3;

  // Usuarios (solo lectura)
  getUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.urlUsuarios);
  }

  getUsuario(id: number): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.urlUsuarios}/${id}`);
  }

  // Libros publicados por un usuario
  getLibrosDeUsuario(usuarioId: number): Observable<Libro[]> {
    return this.http.get<Libro[]>(`${this.urlLibros}?usuarioId=${usuarioId}`);
  }

  // Valoraciones (CRUD)
  getValoraciones(): Observable<ValoracionUsuario[]> {
    return this.http.get<ValoracionUsuario[]>(this.urlValoraciones);
  }

  getValoracionesRecibidas(usuarioId: number): Observable<ValoracionUsuario[]> {
    return this.http.get<ValoracionUsuario[]>(`${this.urlValoraciones}?usuarioEvaluadoId=${usuarioId}`);
  }

   getValoracion(id: number): Observable<ValoracionUsuario> {
    return this.http.get<ValoracionUsuario>(`${this.urlValoraciones}/${id}`);
  }
  getValoracionesHechas(usuarioId: number): Observable<ValoracionUsuario[]> {
    return this.http.get<ValoracionUsuario[]>(`${this.urlValoraciones}?usuarioEvaluadorId=${usuarioId}`);
  }

  crearValoracion(valoracion: ValoracionUsuario): Observable<ValoracionUsuario> {
    return this.http.post<ValoracionUsuario>(this.urlValoraciones, valoracion);
  }

  actualizarValoracion(id: number, valoracion: ValoracionUsuario): Observable<ValoracionUsuario> {
    return this.http.put<ValoracionUsuario>(`${this.urlValoraciones}/${id}`, valoracion);
  }

  eliminarValoracion(id: number): Observable<void> {
    return this.http.delete<void>(`${this.urlValoraciones}/${id}`);
  }
}