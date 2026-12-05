import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ResenaService } from '../../services/ResenaService';
import { Resena } from '../../models/Resena';
import { Libro } from '../../models/Libro';
import { Usuario } from '../../models/Usuario';
import { Categoria } from '../../models/Categoria';
import { GrTarjetaResena } from './gr-tarjeta-resena/gr-tarjeta-resena';
import { Alerta } from '../shared/alerta/alerta';
import { DialogoConfirmacion } from '../shared/dialogo-confirmacion/dialogo-confirmacion';

@Component({
  imports: [RouterLink, GrTarjetaResena, Alerta, DialogoConfirmacion],
  selector: 'app-gestion-resenas',
  styleUrl: './gestion-resenas.css',
  templateUrl: './gestion-resenas.html',
})
export class GestionResenas {
  private resenaService = inject(ResenaService);

  // Senales de datos y filtros
  resenas = signal<Resena[]>([]);
  libros = signal<Libro[]>([]);
  usuarios = signal<Usuario[]>([]);
  categorias = signal<Categoria[]>([]);
  busqueda = signal('');
  filtroCalificacion = signal<number | null>(null);
  filtroCategoria = signal<number | null>(null);
  filtroLibro = signal<number | null>(null);
  cargando = signal(true);
  error = signal('');
  exito = signal('');
  resenaAEliminar = signal<Resena | null>(null);

  resenasFiltradas = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    const calificacion = this.filtroCalificacion();
    const categoriaId = this.filtroCategoria();
    const libroId = this.filtroLibro();

    return this.resenas().filter((r) => {
      const libro = this.libroPorId(r.libroId);
      const coincideTitulo = !texto || (libro?.titulo.toLowerCase().includes(texto) ?? false);
      const coincideCalificacion = calificacion === null || Number(r.calificacion) === calificacion;
      const coincideCategoria = categoriaId === null || Number(libro?.categoriaId) === categoriaId;
      const coincideLibro = libroId === null || Number(r.libroId) === libroId;
      return coincideTitulo && coincideCalificacion && coincideCategoria && coincideLibro;
    });
  });

  promedioGeneral = computed(() => {
    const lista = this.resenasFiltradas();
    if (lista.length === 0) return 0;
    const suma = lista.reduce((acc, r) => acc + Number(r.calificacion), 0);
    return suma / lista.length;
  });

  ngOnInit(): void {
    forkJoin({
      resenas: this.resenaService.getResenas(),
      libros: this.resenaService.getLibros(),
      usuarios: this.resenaService.getUsuarios(),
      categorias: this.resenaService.getCategorias(),
    }).subscribe({
      next: (datos) => {
        this.resenas.set(datos.resenas);
        this.libros.set(datos.libros);
        this.usuarios.set(datos.usuarios);
        this.categorias.set(datos.categorias);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar las reseñas. Verifica que el servidor de datos esté activo.');
        this.cargando.set(false);
      },
    });
  }

  // Actualiza texto de busqueda
  buscar(event: Event): void {
    this.busqueda.set((event.target as HTMLInputElement).value);
  }

  // Filtra por cantidad de estrellas
  filtrarPorCalificacion(event: Event): void {
    const valor = (event.target as HTMLSelectElement).value;
    this.filtroCalificacion.set(valor ? Number(valor) : null);
  }

  // Filtra por categoria del libro
  filtrarPorCategoria(event: Event): void {
    const valor = (event.target as HTMLSelectElement).value;
    this.filtroCategoria.set(valor ? Number(valor) : null);
  }

  // Filtra por libro especifico
  filtrarPorLibro(event: Event): void {
    const valor = (event.target as HTMLSelectElement).value;
    this.filtroLibro.set(valor ? Number(valor) : null);
  }

  // Compara ids sin importar tipo
  libroPorId(id: number): Libro | undefined {
    return this.libros().find((l) => Number(l.id) === Number(id));
  }

  // Obtiene titulo del libro
  tituloLibro(id: number): string {
    return this.libroPorId(id)?.titulo ?? 'Libro desconocido';
  }

  // Obtiene portada del libro
  imagenLibro(id: number): string {
    return this.libroPorId(id)?.imagen ?? '';
  }

  // Obtiene nombre de categoria
  nombreCategoriaLibro(libroId: number): string {
    const libro = this.libroPorId(libroId);
    if (!libro) return '';
    return this.categorias().find((c) => Number(c.id) === Number(libro.categoriaId))?.nombre ?? '';
  }

  // Obtiene nombre del autor
  nombreUsuario(id: number): string {
    return this.usuarios().find((u) => Number(u.id) === Number(id))?.nombre ?? 'Usuario desconocido';
  }

  esMia(r: Resena): boolean {
    return Number(r.usuarioId) === Number(this.resenaService.usuarioActualId);
  }

  // Convierte calificacion en estrellas
  estrellas(valor: number): string {
    const llenas = Math.round(valor);
    return '★'.repeat(llenas) + '☆'.repeat(5 - llenas);
  }

  // Elimina resena 
  confirmarEliminar(): void {
    const resena = this.resenaAEliminar();
    if (!resena || resena.id === undefined) return;

    this.error.set('');
    this.exito.set('');

    this.resenaService.eliminarResena(resena.id).subscribe({
      next: () => {
        this.resenas.update((lista) => lista.filter((r) => r.id !== resena.id));
        this.resenaAEliminar.set(null);
        this.exito.set('Reseña eliminada correctamente.');
      },
      error: () => {
        this.resenaAEliminar.set(null);
        this.error.set('No se pudo eliminar la reseña. Intenta de nuevo en unos momentos.');
      },
    });
  }
}
