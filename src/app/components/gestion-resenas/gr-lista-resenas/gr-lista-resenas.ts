import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { ResenaService } from '../../../services/ResenaService';
import { Libro } from '../../../models/Libro';
import { Resena } from '../../../models/Resena';
import { Alerta } from '../../shared/alerta/alerta';
import { CrConfirmar } from '../../shared/cr-confirmar-eliminacion/cr-confirmar';

@Component({
  imports: [
    RouterLink,
    Alerta,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatPaginatorModule,
    MatSortModule,
    MatTableModule,
  ],
  selector: 'app-gr-lista-resenas',
  styleUrl: './gr-lista-resenas.css',
  templateUrl: './gr-lista-resenas.html',
})
export class GrListaResenas implements OnInit {
  private resenaService = inject(ResenaService);
  private dialog = inject(MatDialog);

  libros = signal<Libro[]>([]);
  dataSource = new MatTableDataSource<Resena>([]);
  columnas = ['libro', 'calificacion', 'titulo', 'comentario', 'fecha', 'acciones'];

  cargando = signal(true);
  errorGeneral = signal('');
  exito = signal('');

  // Conecta paginador cuando existe tabla
  @ViewChild(MatPaginator) set paginator(p: MatPaginator) {
    this.dataSource.paginator = p;
  }

  // Conecta ordenamiento cuando existe tabla
  @ViewChild(MatSort) set sort(s: MatSort) {
    this.dataSource.sort = s;
  }

  constructor() {
    this.dataSource.filterPredicate = (r, filtro) =>
      this.tituloLibro(r.libroId).toLowerCase().includes(filtro) ||
      r.titulo.toLowerCase().includes(filtro) ||
      r.comentario.toLowerCase().includes(filtro);

    this.dataSource.sortingDataAccessor = (r, columna) => {
      switch (columna) {
        case 'libro': return this.tituloLibro(r.libroId).toLowerCase();
        case 'calificacion': return r.calificacion;
        case 'titulo': return r.titulo.toLowerCase();
        case 'comentario': return r.comentario.toLowerCase();
        case 'fecha': return r.fecha;
        default: return '';
      }
    };
  }

  ngOnInit(): void {
    forkJoin({
      libros: this.resenaService.getLibros(),
      resenas: this.resenaService.getResenas(),
    }).subscribe({
      next: (datos) => {
        this.libros.set(datos.libros.map((l) => ({ ...l, id: Number(l.id) })));
        // Filtra solo resenas del usuario activo
        this.dataSource.data = datos.resenas.filter(
          (r) => Number(r.usuarioId) === Number(this.resenaService.usuarioActualId)
        );
        this.cargando.set(false);
      },
      error: () => {
        this.errorGeneral.set('No se pudieron cargar tus reseñas. Verifica que el servidor de datos esté activo.');
        this.cargando.set(false);
      },
    });
  }

  buscar(event: Event): void {
    this.dataSource.filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
  }

  tituloLibro(id: number): string {
    return this.libros().find((l) => Number(l.id) === Number(id))?.titulo ?? 'Libro desconocido';
  }

  estrellas(valor: number): string {
    return '★'.repeat(valor) + '☆'.repeat(5 - valor);
  }

  // Abre dialogo para confirmar borrado
  eliminarResena(resena: Resena): void {
    this.dialog
      .open(CrConfirmar, { data: { encabezado: 'Eliminar reseña', titulo: resena.titulo } })
      .afterClosed()
      .subscribe((confirmado: boolean) => {
        if (!confirmado || resena.id === undefined) return;

        this.errorGeneral.set('');
        this.exito.set('');

        this.resenaService.eliminarResena(resena.id).subscribe({
          next: () => {
            this.dataSource.data = this.dataSource.data.filter((r) => r.id !== resena.id);
            this.exito.set('Reseña eliminada correctamente.');
          },
          error: () => {
            this.errorGeneral.set('No se pudo eliminar la reseña. Intenta de nuevo en unos momentos.');
          },
        });
      });
  }
}
