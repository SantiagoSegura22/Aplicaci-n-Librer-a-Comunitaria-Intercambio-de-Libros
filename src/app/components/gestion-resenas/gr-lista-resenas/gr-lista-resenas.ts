import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ResenaService } from '../../../services/ResenaService';
import { Libro } from '../../../models/Libro';
import { Resena } from '../../../models/Resena';
import { Alerta } from '../../shared/alerta/alerta';
import { DialogoConfirmacion } from '../../shared/dialogo-confirmacion/dialogo-confirmacion';

@Component({
  imports: [RouterLink, Alerta, DialogoConfirmacion],
  selector: 'app-gr-lista-resenas',
  styleUrl: './gr-lista-resenas.css',
  templateUrl: './gr-lista-resenas.html',
})
export class GrListaResenas {
  private resenaService = inject(ResenaService);

  // Senales de estado y datos
  libros = signal<Libro[]>([]);
  resenas = signal<Resena[]>([]);
  busqueda = signal('');
  cargando = signal(true);
  errorGeneral = signal('');
  exito = signal('');
  resenaAEliminar = signal<Resena | null>(null);

  // Filtra resenas por libro o texto
  resenasFiltradas = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    return this.resenas().filter(
      (r) =>
        this.tituloLibro(r.libroId).toLowerCase().includes(texto) ||
        r.titulo.toLowerCase().includes(texto) ||
        r.comentario.toLowerCase().includes(texto)
    );
  });

  // Carga libros y resenas del usuario
  ngOnInit(): void {
    forkJoin({
      libros: this.resenaService.getLibros(),
      resenas: this.resenaService.getResenas(),
    }).subscribe({
      next: (datos) => {
        this.libros.set(datos.libros);
        // Filtra solo resenas del usuario actual
        const propias = datos.resenas.filter(
          (r) => Number(r.usuarioId) === Number(this.resenaService.usuarioActualId)
        );
        this.resenas.set(propias);
        this.cargando.set(false);
      },
      error: () => {
        this.errorGeneral.set('No se pudieron cargar tus reseñas. Verifica que el servidor de datos esté activo.');
        this.cargando.set(false);
      },
    });
  }

  // Actualiza el termino de busqueda
  buscar(event: Event): void {
    this.busqueda.set((event.target as HTMLInputElement).value);
  }

  // Obtiene el titulo del libro
  tituloLibro(id: number): string {
    return this.libros().find((l) => Number(l.id) === Number(id))?.titulo ?? 'Libro desconocido';
  }

  // Convierte calificacion numerica en estrellas
  estrellas(valor: number): string {
    return '★'.repeat(valor) + '☆'.repeat(5 - valor);
  }

  // Elimina tras confirmar 
  confirmarEliminar(): void {
    const resena = this.resenaAEliminar();
    if (!resena || resena.id === undefined) return;

    this.errorGeneral.set('');
    this.exito.set('');

    this.resenaService.eliminarResena(resena.id).subscribe({
      next: () => {
        this.resenas.update((lista) => lista.filter((r) => r.id !== resena.id));
        this.resenaAEliminar.set(null);
        this.exito.set('Reseña eliminada correctamente.');
      },
      error: () => {
        this.resenaAEliminar.set(null);
        this.errorGeneral.set('No se pudo eliminar la reseña. Intenta de nuevo en unos momentos.');
      },
    });
  }
}