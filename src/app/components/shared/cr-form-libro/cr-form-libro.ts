import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { Libro } from '../../../models/Libro';
import { AreasT } from '../../../models/AreasT';
import { Catalogo } from '../../../models/Catalogo';
import { CatalogosServices } from '../../../services/catalogosService';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';



@Component({
  selector: 'app-cr-form-libro',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  styleUrl: './cr-form-libro.css',
  templateUrl: './cr-form-libro.html',
})
export class CrFormLibro implements OnInit {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<CrFormLibro>);
  private catalogos = inject(CatalogosServices);
  private destroyRef = inject(DestroyRef);

  data = inject<{ libro?: Libro; areas: AreasT[] }>(MAT_DIALOG_DATA);

  // Usuario "logueado" simulado. Cuando tengas login, reemplázalo por el id real.
  private readonly USUARIO_ACTUAL = 1;

  // listas que salen del json
  estados = signal<Catalogo[]>([]);
  publicaciones = signal<Catalogo[]>([]);
  disponibilidades = signal<Catalogo[]>([]);

  form = this.fb.group({
    titulo: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
    autor: ['', [Validators.required, Validators.maxLength(60)]],
    descripcion: ['', [Validators.required, Validators.maxLength(300)]],
    areaTematicaId: [null as number | null, Validators.required],
    estadoFisico: ['', Validators.required],
    tipoPublicacion: ['', Validators.required],
    disponibilidad: ['Disponible', Validators.required],
    fechaPublicacion: ['', Validators.required],
    precio: [0, [Validators.required, Validators.min(0)]],
    imagen: ['', Validators.required],
  });

  get esEdicion(): boolean {
    return !!this.data.libro;
  }

  ngOnInit(): void {
    this.catalogos.getEstadosFisicos().subscribe((d) => this.estados.set(d));
    this.catalogos.getTiposPublicacion().subscribe((d) => this.publicaciones.set(d));
    this.catalogos.getDisponibilidades().subscribe((d) => this.disponibilidades.set(d));

    if (this.data.libro) {
      this.form.patchValue(this.data.libro); // al editar, llena los campos
    }

    // al editar, aplica la regla con el tipo que ya tiene el libro
    this.aplicarReglaPrecio(this.form.controls.tipoPublicacion.value);

    // y reacciona cada vez que cambie el tipo
    this.form.controls.tipoPublicacion.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((tipo) => this.aplicarReglaPrecio(tipo));

  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const valor = this.form.getRawValue();

    // la categoría se saca del área temática elegida
    const area = this.data.areas.find((a) => Number(a.id) === Number(valor.areaTematicaId));

    this.dialogRef.close({
      ...this.data.libro, // primero lo viejo (id, usuarioId)
      ...valor,           // luego lo que escribió el usuario
      // el json espera números, no texto
      areaTematicaId: Number(valor.areaTematicaId),
      categoriaId: Number(area?.categoriaId),
      usuarioId: this.data.libro?.usuarioId ?? this.USUARIO_ACTUAL,
      precio: Number(valor.precio),
    });
  }

  // Ajusta el precio según el tipo de publicación elegido
  private aplicarReglaPrecio(tipo: string | null): void {
    const precio = this.form.controls.precio;

    if (tipo === 'Donación') {
      precio.setValue(0);
      precio.setValidators([Validators.required]);
      precio.disable();
    } else {
      precio.enable();
      precio.setValidators([Validators.required, Validators.min(0.01)]);
      // si venía en 0 de una donación, lo limpia para que el usuario escriba el precio
      if (tipo === 'Venta' && Number(precio.value) === 0) {
        precio.setValue(null as any);
      }
    }
    precio.updateValueAndValidity();
  }

  // si el campo está vacío, al enfocarlo pone la fecha de hoy (sigue siendo editable)
ponerFechaHoy(): void {
  const control = this.form.controls.fechaPublicacion;
  if (!control.value) {
    // formato yyyy-MM-dd en hora local (toISOString usaría UTC y podría dar el día siguiente)
    const hoy = new Date();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');
    control.setValue(`${hoy.getFullYear()}-${mes}-${dia}`);
  }
}
}