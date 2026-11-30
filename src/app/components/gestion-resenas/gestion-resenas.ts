import { Component, signal } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-gestion-resenas',
  styleUrl: './gestion-resenas.css',
  templateUrl: './gestion-resenas.html',
})
export class GestionResenas {

  // controla si el formulario esta abierto
  mostrarFormulario = signal(false);

  // modo: crear o editar
  modoFormulario = signal<'crear' | 'editar'>('crear');

  abrirCrear(): void {
    this.modoFormulario.set('crear');
    this.mostrarFormulario.set(true);
  }

  abrirEditar(): void {
    this.modoFormulario.set('editar');
    this.mostrarFormulario.set(true);
  }

  cerrarFormulario(): void {
    this.mostrarFormulario.set(false);
  }
}
