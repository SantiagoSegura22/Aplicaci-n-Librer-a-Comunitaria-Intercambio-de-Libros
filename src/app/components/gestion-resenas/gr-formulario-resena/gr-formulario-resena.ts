import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { ResenaService } from '../../../services/ResenaService';
import { Libro } from '../../../models/Libro';
import { Usuario } from '../../../models/Usuario';
import { Resena } from '../../../models/Resena';
import { Alerta } from '../../shared/alerta/alerta';

type Campo = 'libroId' | 'calificacion' | 'titulo' | 'comentario' | 'usuarioId' | 'fecha';

@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink,
    Alerta,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatRadioModule,
    MatSelectModule,
  ],
  selector: 'app-gr-formulario-resena',
  styleUrl: './gr-formulario-resena.css',
  templateUrl: './gr-formulario-resena.html',
})
export class GrFormularioResena implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private resenaService = inject(ResenaService);

  libros = signal<Libro[]>([]);
  usuarios = signal<Usuario[]>([]);
  filtroLibro = signal('');
  calificaciones = [1, 2, 3, 4, 5];

  modoEdicion = false;
  idResena: number | string | null = null;
  guardando = signal(false);
  errorGeneral = signal('');
  exito = signal('');

  // Fecha actual en formato local
  hoy = new Date().toLocaleDateString('en-CA');

  // Filtra libros por titulo o autor
  librosFiltrados = computed(() => {
    const texto = this.filtroLibro().trim().toLowerCase();
    if (!texto) return this.libros();
    return this.libros().filter(
      (l) => l.titulo.toLowerCase().includes(texto) || l.autor.toLowerCase().includes(texto)
    );
  });

  form = this.fb.group({
    libroId: [null as number | null, [Validators.required]],
    calificacion: [null as number | null, [Validators.required, Validators.min(1), Validators.max(5)]],
    titulo: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
    comentario: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(300)]],
    usuarioId: [this.resenaService.usuarioActualId as number | null, [Validators.required]],
    fecha: [this.hoy, [Validators.required, this.fechaNoFutura.bind(this)]],
  });

  // Impide seleccionar fechas futuras
  fechaNoFutura(control: AbstractControl): ValidationErrors | null {
    return control.value && control.value > this.hoy ? { fechaFutura: true } : null;
  }

  ngOnInit(): void {
    forkJoin({
      libros: this.resenaService.getLibros(),
      usuarios: this.resenaService.getUsuarios(),
    }).subscribe({
      next: (datos) => {
        this.libros.set(datos.libros.map((l) => ({ ...l, id: Number(l.id) })));
        this.usuarios.set(datos.usuarios.map((u) => ({ ...u, id: Number(u.id) })));
      },
      error: () => {
        this.errorGeneral.set('No se pudieron cargar los libros o usuarios. Verifica que el servidor de datos esté activo.');
      },
    });

    const idParam = this.route.snapshot.paramMap.get('id');
    const libroParam = this.route.snapshot.queryParamMap.get('libro');

    if (idParam) {
      this.modoEdicion = true;
      this.idResena = idParam;
      this.resenaService.getResena(this.idResena).subscribe({
        next: (r) => {
          // Bloquea edicion de resenas ajenas
          if (Number(r.usuarioId) !== Number(this.resenaService.usuarioActualId)) {
            this.errorGeneral.set('Solo puedes editar tus propias reseñas.');
            this.form.disable();
            return;
          }
          this.form.patchValue({
            ...r,
            libroId: Number(r.libroId),
            usuarioId: Number(r.usuarioId),
            calificacion: Number(r.calificacion),
          });
          this.form.controls.libroId.disable();
          this.form.controls.usuarioId.disable();
        },
        error: () => {
          this.errorGeneral.set('No se encontró la reseña que intentas editar.');
          this.form.disable();
        },
      });
    } else if (libroParam) {
      this.form.patchValue({ libroId: Number(libroParam) });
    }
  }

  filtrarLibros(event: Event): void {
    this.filtroLibro.set((event.target as HTMLInputElement).value);
  }

  mensajeCampo(campo: Campo): string {
    const c = this.form.controls[campo];
    if (!c.touched || !c.errors) return '';
    if (c.errors['required']) return 'Este campo es obligatorio.';
    if (c.errors['minlength']) return `Debe tener al menos ${c.errors['minlength'].requiredLength} caracteres.`;
    if (c.errors['maxlength']) return `No puede superar los ${c.errors['maxlength'].requiredLength} caracteres.`;
    if (c.errors['fechaFutura']) return 'La fecha no puede ser futura.';
    return 'El valor ingresado no es válido.';
  }

  guardar(): void {
    this.errorGeneral.set('');
    this.exito.set('');

    if (this.form.disabled) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorGeneral.set('Revisa los campos marcados antes de guardar.');
      return;
    }

    const f = this.form.getRawValue();
    const resena: Resena = {
      libroId: Number(f.libroId!),
      usuarioId: Number(f.usuarioId!),
      calificacion: Number(f.calificacion!),
      titulo: f.titulo!.trim(),
      comentario: f.comentario!.trim(),
      fecha: f.fecha!,
    };

    this.guardando.set(true);
    const peticion =
      this.modoEdicion && this.idResena !== null
        ? this.resenaService.actualizarResena(this.idResena, { ...resena, id: this.idResena })
        : this.resenaService.crearResena(resena);

    peticion.subscribe({
      next: () => {
        this.exito.set(this.modoEdicion ? 'Reseña actualizada correctamente.' : 'Reseña guardada correctamente.');
        setTimeout(() => this.router.navigate(['/gestion-resenas']), 1200);
      },
      error: () => {
        this.errorGeneral.set('No se pudo guardar la reseña. Intenta de nuevo en unos momentos.');
        this.guardando.set(false);
      },
    });
  }
}
