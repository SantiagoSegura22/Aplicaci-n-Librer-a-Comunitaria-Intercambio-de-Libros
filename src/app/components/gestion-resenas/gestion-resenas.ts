import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ResenaService } from '../../services/ResenaService';
import { Resena } from '../../models/Resena';
import { Libro } from '../../models/Libro';
import { Usuario } from '../../models/Usuario';
import { Categoria } from '../../models/Categoria';
import { GrTarjetaResena } from './gr-tarjeta-resena/gr-tarjeta-resena';
import { Alerta } from '../shared/alerta/alerta';
import { CrConfirmar } from '../shared/cr-confirmar-eliminacion/cr-confirmar';

@Component({
  imports: [
    RouterLink,
    GrTarjetaResena,
    Alerta,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  selector: 'app-gestion-resenas',
  styleUrl: './gestion-resenas.css',
  templateUrl: './gestion-resenas.html',
})
export class GestionResenas implements OnInit {
  private resenaService = inject(ResenaService);
  private dialog = inject(MatDialog);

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

  // Filtra resenas segun criterios activos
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

  // Calcula promedio de resenas visibles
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
        this.libros.set(datos.libros.map((l) => ({ ...l, id: Number(l.id) })));
        this.usuarios.set(datos.usuarios.map((u) => ({ ...u, id: Number(u.id) })));
        this.categorias.set(datos.categorias.map((c) => ({ ...c, id: Number(c.id) })));
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar las reseñas. Verifica que el servidor de datos esté activo.');
        this.cargando.set(false);
      },
    });
  }

  buscar(event: Event): void {
    this.busqueda.set((event.target as HTMLInputElement).value);
  }

  // Compara ids sin importar tipo
  libroPorId(id: number): Libro | undefined {
    return this.libros().find((l) => Number(l.id) === Number(id));
  }

  tituloLibro(id: number): string {
    return this.libroPorId(id)?.titulo ?? 'Libro desconocido';
  }

  imagenLibro(id: number): string {
    return this.libroPorId(id)?.imagen ?? '';
  }

  nombreCategoriaLibro(libroId: number): string {
    const libro = this.libroPorId(libroId);
    if (!libro) return '';
    return this.categorias().find((c) => Number(c.id) === Number(libro.categoriaId))?.nombre ?? '';
  }

  nombreUsuario(id: number): string {
    return this.usuarios().find((u) => Number(u.id) === Number(id))?.nombre ?? 'Usuario desconocido';
  }

  // Valida autoria del usuario activo
  esMia(r: Resena): boolean {
    return Number(r.usuarioId) === Number(this.resenaService.usuarioActualId);
  }

  estrellas(valor: number): string {
    const llenas = Math.round(valor);
    return '★'.repeat(llenas) + '☆'.repeat(5 - llenas);
  }

  // Abre dialogo para confirmar borrado
  eliminarResena(resena: Resena): void {
    this.dialog
      .open(CrConfirmar, { data: { encabezado: 'Eliminar reseña', titulo: resena.titulo } })
      .afterClosed()
      .subscribe((confirmado: boolean) => {
        if (!confirmado || resena.id === undefined) return;

        this.error.set('');
        this.exito.set('');

        this.resenaService.eliminarResena(resena.id).subscribe({
          next: () => {
            this.resenas.update((lista) => lista.filter((r) => r.id !== resena.id));
            this.exito.set('Reseña eliminada correctamente.');
          },
          error: () => {
            this.error.set('No se pudo eliminar la reseña. Intenta de nuevo en unos momentos.');
          },
        });
      });
  }
}
