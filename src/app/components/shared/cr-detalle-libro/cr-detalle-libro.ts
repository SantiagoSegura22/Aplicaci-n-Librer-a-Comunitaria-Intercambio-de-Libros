import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { Libro } from '../../../models/Libro';
import { AreasT } from '../../../models/AreasT';

@Component({
  imports: [],
  selector: 'app-cr-detalle-libro',
  styleUrl: './cr-detalle-libro.css',
  templateUrl: './cr-detalle-libro.html',
})
export class CrDetalleLibro {
@Input() libro!: Libro;
@Input() areaTematica = 'Sin área temática';


//necesito entender esto 
@Output() cerrarModal = new EventEmitter<void>();

  cerrar(): void {
    this.cerrarModal.emit();
  }

  libroSolicitado(){
    alert('Tu solicitud se a enviado');
  }
}
