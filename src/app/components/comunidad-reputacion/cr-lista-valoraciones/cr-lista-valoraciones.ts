import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ComunidadService } from '../../../services/ComunidadService';
import { Usuario } from '../../../models/Usuario';
import { ValoracionUsuario } from '../../../models/ValoracionUsuario';
import { Alerta } from '../../shared/alerta/alerta';
import { DialogoConfirmacion } from '../../shared/dialogo-confirmacion/dialogo-confirmacion';

@Component({
  imports: [RouterLink, Alerta, DialogoConfirmacion],
  selector: 'app-cr-lista-valoraciones',
  styleUrl: './cr-lista-valoraciones.css',
  templateUrl: './cr-lista-valoraciones.html',
})
export class CrListaValoraciones {
  private comunidadService = inject(ComunidadService);

  usuarios = signal<Usuario[]>([]);
  valoraciones = signal<ValoracionUsuario[]>([]);
  busqueda = signal('');
  cargando = signal(true);
  errorGeneral = signal('');
  exito = signal('');
  valoracionAEliminar = signal<ValoracionUsuario | null>(null);

  valoracionesFiltradas = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    return this.valoraciones().filter(
      (v) =>
        this.nombreUsuario(v.usuarioEvaluadoId).toLowerCase().includes(texto) ||
        v.comentario.toLowerCase().includes(texto) ||
        v.tipoExperiencia.toLowerCase().includes(texto)
    );
  });

  ngOnInit(): void {
    forkJoin({
      usuarios: this.comunidadService.getUsuarios(),
      valoraciones: this.comunidadService.getValoracionesHechas(this.comunidadService.usuarioActualId),
    }).subscribe({
      next: (datos) => {
        this.usuarios.set(datos.usuarios);
        this.valoraciones.set(datos.valoraciones);
        this.cargando.set(false);
      },
      error: () => {
        this.errorGeneral.set('No se pudieron cargar tus valoraciones. Verifica que el servidor de datos esté activo.');
        this.cargando.set(false);
      },
    });
  }

  buscar(event: Event): void {
    this.busqueda.set((event.target as HTMLInputElement).value);
  }

  nombreUsuario(id: number): string {
    return this.usuarios().find((u) => u.id === id)?.nombre ?? 'Usuario desconocido';
  }

  estrellas(valor: number): string {
    return '★'.repeat(valor) + '☆'.repeat(5 - valor);
  }

  confirmarEliminar(): void {
    const valoracion = this.valoracionAEliminar();
    if (!valoracion || valoracion.id === undefined) return;

    this.errorGeneral.set('');
    this.exito.set('');

    this.comunidadService.eliminarValoracion(valoracion.id).subscribe({
      next: () => {
        this.valoraciones.update((lista) => lista.filter((v) => v.id !== valoracion.id));
        this.valoracionAEliminar.set(null);
        this.exito.set('Valoración eliminada correctamente.');
      },
      error: () => {
        this.valoracionAEliminar.set(null);
        this.errorGeneral.set('No se pudo eliminar la valoración. Intenta de nuevo en unos momentos.');
      },
    });
  }
}