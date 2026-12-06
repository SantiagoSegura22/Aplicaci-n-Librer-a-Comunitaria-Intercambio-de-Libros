import { Component, Input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { Resena } from '../../../models/Resena';

@Component({
  imports: [MatCardModule],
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

  // Convierte valor numerico en estrellas
  estrellas(valor: number): string {
    const llenas = Math.round(valor);
    return '★'.repeat(llenas) + '☆'.repeat(5 - llenas);
  }
}
