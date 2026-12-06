import { API_URL } from './api.config';
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Usuario } from '../models/Usuario';
import { ValoracionUsuario } from '../models/ValoracionUsuario';
import { Libro } from '../models/Libro';

@Injectable({
  providedIn: 'root',
})
export class ComunidadService {
  private http = inject(HttpClient);
  private urlUsuarios = `${API_URL}/usuarios`;
  private urlValoraciones = `${API_URL}/valoraciones`;
  private urlLibros = `${API_URL}/libros`;

    // Usuario "logueado": Marvin Castro
  readonly usuarioActualId = 3;

  private normalizarUsuario = (u: Usuario): Usuario => ({ ...u, id: Number(u.id) });

  // Usuarios (solo lectura)
  getUsuarios(): Observable<Usuario[]> {
    return this.http
      .get<Usuario[]>(this.urlUsuarios)
      .pipe(map((lista) => lista.map(this.normalizarUsuario)));
  }

  getUsuario(id: number): Observable<Usuario> {
    return this.http
      .get<Usuario>(`${this.urlUsuarios}/${id}`)
      .pipe(map(this.normalizarUsuario));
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

   getValoracion(id: number | string): Observable<ValoracionUsuario> {
    return this.http.get<ValoracionUsuario>(`${this.urlValoraciones}/${id}`);
  }
  getValoracionesHechas(usuarioId: number): Observable<ValoracionUsuario[]> {
    return this.http.get<ValoracionUsuario[]>(`${this.urlValoraciones}?usuarioEvaluadorId=${usuarioId}`);
  }

  crearValoracion(valoracion: ValoracionUsuario): Observable<ValoracionUsuario> {
    return this.http.post<ValoracionUsuario>(this.urlValoraciones, valoracion);
  }

  actualizarValoracion(id: number | string, valoracion: ValoracionUsuario): Observable<ValoracionUsuario> {
    return this.http.put<ValoracionUsuario>(`${this.urlValoraciones}/${id}`, valoracion);
  }

  eliminarValoracion(id: number | string): Observable<void> {
    return this.http.delete<void>(`${this.urlValoraciones}/${id}`);
  }
}