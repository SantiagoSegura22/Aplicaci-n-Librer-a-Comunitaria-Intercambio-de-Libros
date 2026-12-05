import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ComunidadService } from '../../../services/ComunidadService';
import { Usuario } from '../../../models/Usuario';
import { ValoracionUsuario } from '../../../models/ValoracionUsuario';
import { Alerta } from '../../shared/alerta/alerta';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';

type Campo = 'usuarioEvaluadoId' | 'calificacion' | 'tipoExperiencia' | 'comentario' | 'fecha';

@Component({
  imports: [ReactiveFormsModule, RouterLink, Alerta, 
    MatButtonModule, MatCardModule, MatFormFieldModule,
    MatInputModule, MatRadioModule, MatSelectModule,],
  selector: 'app-cr-formulario-valoracion',
  styleUrl: './cr-formulario-valoracion.css',
  templateUrl: './cr-formulario-valoracion.html',
})
export class CrFormularioValoracion implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private comunidadService = inject(ComunidadService);

  usuarios = signal<Usuario[]>([]);
  // No se puede valorar a uno mismo: se excluye al usuario actual de la lista
  usuariosValorables = computed(() =>
    this.usuarios().filter((u) => u.id !== this.comunidadService.usuarioActualId)
  );

  tiposExperiencia = ['Venta', 'Donación', 'Intercambio'];
  calificaciones = [1, 2, 3, 4, 5];

  modoEdicion = false;
  idValoracion: number | string | null = null;
  guardando = signal(false);
  errorGeneral = signal('');
  exito = signal('');

  // Fecha de hoy en formato AAAA-MM-DD (hora local)
  hoy = new Date().toLocaleDateString('en-CA');

  form = this.fb.group({
    usuarioEvaluadoId: [null as number | null, [Validators.required, this.noAutovaloracion.bind(this)]],
    calificacion: [null as number | null, [Validators.required, Validators.min(1), Validators.max(5)]],
    tipoExperiencia: ['', [Validators.required]],
    comentario: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(300)]],
    fecha: [this.hoy, [Validators.required, this.fechaNoFutura.bind(this)]],
  });

  // Validación personalizada: no puedes valorarte a ti mismo
  noAutovaloracion(control: AbstractControl): ValidationErrors | null {
    return control.value === this.comunidadService.usuarioActualId ? { autovaloracion: true } : null;
  }

  // Validación personalizada: la fecha no puede ser futura
  fechaNoFutura(control: AbstractControl): ValidationErrors | null {
    return control.value && control.value > this.hoy ? { fechaFutura: true } : null;
  }

  ngOnInit(): void {
    this.comunidadService.getUsuarios().subscribe({
      next: (usuarios) => this.usuarios.set(usuarios),
      error: () => this.errorGeneral.set('No se pudo cargar la lista de usuarios. Verifica que el servidor de datos esté activo.'),
    });

    const idParam = this.route.snapshot.paramMap.get('id');
    const usuarioParam = this.route.snapshot.queryParamMap.get('usuario');

    if (idParam) {
      // Modo edición: carga la valoración existente
      this.modoEdicion = true;
      this.idValoracion = idParam;
      this.comunidadService.getValoracion(this.idValoracion).subscribe({
        next: (v) => {
          if (v.usuarioEvaluadorId !== this.comunidadService.usuarioActualId) {
            this.errorGeneral.set('Solo puedes editar tus propias valoraciones.');
            this.form.disable();
            return;
          }
          this.form.patchValue(v);
          this.form.controls.usuarioEvaluadoId.disable(); // no se cambia a quién se valora
        },
        error: () => {
          this.errorGeneral.set('No se encontró la valoración que intentas editar.');
          this.form.disable();
        },
      });
    } else if (usuarioParam) {
      // Viene desde el perfil: deja el usuario ya seleccionado
      this.form.patchValue({ usuarioEvaluadoId: Number(usuarioParam) });
    }
  }

  mensajeCampo(campo: Campo): string {
    const c = this.form.controls[campo];
    if (!c.touched || !c.errors) return '';
    if (c.errors['required']) return 'Este campo es obligatorio.';
    if (c.errors['autovaloracion']) return 'No puedes valorarte a ti mismo.';
    if (c.errors['minlength']) return `El comentario debe tener al menos ${c.errors['minlength'].requiredLength} caracteres.`;
    if (c.errors['maxlength']) return 'El comentario no puede superar los 300 caracteres.';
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
    const valoracion: ValoracionUsuario = {
      usuarioEvaluadoId: f.usuarioEvaluadoId!,
      usuarioEvaluadorId: this.comunidadService.usuarioActualId,
      calificacion: f.calificacion!,
      comentario: f.comentario!.trim(),
      tipoExperiencia: f.tipoExperiencia!,
      fecha: f.fecha!,
    };

    this.guardando.set(true);
    const peticion =
      this.modoEdicion && this.idValoracion !== null
        ? this.comunidadService.actualizarValoracion(this.idValoracion, { ...valoracion, id: this.idValoracion })
        : this.comunidadService.crearValoracion(valoracion);

    peticion.subscribe({
      next: (guardada) => {
        this.exito.set(this.modoEdicion ? 'Valoración actualizada correctamente.' : 'Valoración guardada correctamente.');
        setTimeout(() => this.router.navigate(['/comunidad-reputacion/usuario', guardada.usuarioEvaluadoId]), 1200);
      },
      error: () => {
        this.errorGeneral.set('No se pudo guardar la valoración. Intenta de nuevo en unos momentos.');
        this.guardando.set(false);
      },
    });
  }
}