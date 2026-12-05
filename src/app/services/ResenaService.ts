import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Resena } from '../models/Resena';
import { Libro } from '../models/Libro';
import { Usuario } from '../models/Usuario';
import { Categoria } from '../models/Categoria';

@Injectable({
  providedIn: 'root',
})
export class ResenaService {
  private http = inject(HttpClient);
  private urlResenas = 'http://localhost:3000/resenas';
  private urlLibros = 'http://localhost:3000/libros';
  private urlUsuarios = 'http://localhost:3000/usuarios';
  private urlCategorias = 'http://localhost:3000/categorias';

  // Usuario activo simulado Jordy Chango
  readonly usuarioActualId = 2;

  getResenas(): Observable<Resena[]> {
    return this.http.get<Resena[]>(this.urlResenas);
  }

  getResena(id: number | string): Observable<Resena> {
    return this.http.get<Resena>(`${this.urlResenas}/${id}`);
  }

  getResenasPorLibro(libroId: number): Observable<Resena[]> {
    return this.http.get<Resena[]>(`${this.urlResenas}?libroId=${libroId}`);
  }

  getResenasDeUsuario(usuarioId: number): Observable<Resena[]> {
    return this.http.get<Resena[]>(`${this.urlResenas}?usuarioId=${usuarioId}`);
  }

  crearResena(resena: Resena): Observable<Resena> {
    return this.http.post<Resena>(this.urlResenas, resena);
  }

  actualizarResena(id: number | string, resena: Resena): Observable<Resena> {
    return this.http.put<Resena>(`${this.urlResenas}/${id}`, resena);
  }

  eliminarResena(id: number | string): Observable<void> {
    return this.http.delete<void>(`${this.urlResenas}/${id}`);
  }

  getLibros(): Observable<Libro[]> {
    return this.http.get<Libro[]>(this.urlLibros);
  }

  getUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.urlUsuarios);
  }

  getCategorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(this.urlCategorias);
  }
}
