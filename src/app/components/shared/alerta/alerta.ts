import { Component, EventEmitter, Input, Output } from '@angular/core';

export type TipoAlerta = 'exito' | 'error' | 'advertencia' | 'info';

@Component({
  imports: [],
  selector: 'app-alerta',
  styleUrl: './alerta.css',
  templateUrl: './alerta.html',
})
export class Alerta {
  // Tipo de alerta: cambia el color y el icono
  @Input() tipo: TipoAlerta = 'info';

  // Texto que se muestra. Si viene vacío, la alerta no aparece
  @Input() mensaje = '';

  // Si es true, muestra la X para cerrarla
  @Input() cerrable = false;

  // Aviso al padre cuando el usuario pulsa la X
  @Output() cerrar = new EventEmitter<void>();

  iconos: Record<TipoAlerta, string> = {
    exito: 'fa-circle-check',
    error: 'fa-circle-xmark',
    advertencia: 'fa-triangle-exclamation',
    info: 'fa-circle-info',
  };
}