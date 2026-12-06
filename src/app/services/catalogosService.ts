import { API_URL } from './api.config';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Catalogo } from '../models/Catalogo';

@Injectable({
  providedIn: 'root',
})
export class CatalogosServices {
  private baseUrl = API_URL;

  constructor(private http: HttpClient) {}

  getEstadosFisicos(): Observable<Catalogo[]> {
    return this.http.get<Catalogo[]>(`${this.baseUrl}/estadosFisicos`);
  }

  getTiposPublicacion(): Observable<Catalogo[]> {
    return this.http.get<Catalogo[]>(`${this.baseUrl}/tiposPublicacion`);
  }

  getDisponibilidades(): Observable<Catalogo[]> {
    return this.http.get<Catalogo[]>(`${this.baseUrl}/disponibilidades`);
  }
}