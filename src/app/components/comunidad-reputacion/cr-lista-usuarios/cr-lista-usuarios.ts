import { Component, EventEmitter, Input, Output } from '@angular/core';
import { UsuarioReputacion } from '../../../models/UsuarioReputacion';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';

@Component({
  imports: [MatCardModule, MatButtonModule],
  selector: 'app-cr-lista-usuarios',
  styleUrl: './cr-lista-usuarios.css',
  templateUrl: './cr-lista-usuarios.html',
})
export class CrListaUsuarios {
  // Datos que recibe desde la página
  @Input() usuarios: UsuarioReputacion[] = [];

  // Aviso que envía al padre cuando se pulsa "Ver perfil"
  @Output() verPerfil = new EventEmitter<UsuarioReputacion>();

  estrellas(promedio: number): string {
    const llenas = Math.round(promedio);
    return '★'.repeat(llenas) + '☆'.repeat(5 - llenas);
  }
}