import { Component, Input } from '@angular/core';
import { Resena } from '../../../models/Resena';

@Component({
  imports: [],
  selector: 'app-gr-tarjeta-resena',
  styleUrl: './gr-tarjeta-resena.css',
  templateUrl: './gr-tarjeta-resena.html',
})
export class GrTarjetaResena {
  @Input() resena!: Resena;
  @Input() tituloLibro = '';
  @Input() imagenLibro = '';
  @Input() categoriaLibro = '';
  @Input() nombreUsuario = '';

  // Convierte calificacion numerica en estrellas
  estrellas(valor: number): string {
    const llenas = Math.round(valor);
    return '★'.repeat(llenas) + '☆'.repeat(5 - llenas);
  }
}