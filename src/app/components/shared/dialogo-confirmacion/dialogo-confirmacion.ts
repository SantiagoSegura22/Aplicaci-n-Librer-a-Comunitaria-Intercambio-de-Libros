import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-dialogo-confirmacion',
  styleUrl: './dialogo-confirmacion.css',
  templateUrl: './dialogo-confirmacion.html',
})
export class DialogoConfirmacion {
  @Input() abierto = false;
  @Input() titulo = 'Confirmar acción';
  @Input() mensaje = '¿Estás seguro de continuar?';
  @Input() textoConfirmar = 'Confirmar';
  @Input() textoCancelar = 'Cancelar';

  @Output() confirmar = new EventEmitter<void>();
  @Output() cancelar = new EventEmitter<void>();
}