import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-cr-confirmar',
  imports: [MatDialogModule, MatButtonModule],
  styleUrl: './cr-confirmar.css',
  templateUrl: './cr-confirmar.html',
})
export class CrConfirmar {
  // datos que le manda el padre al abrir la ventana
  data = inject<{ encabezado?: string; titulo: string }>(MAT_DIALOG_DATA);
}