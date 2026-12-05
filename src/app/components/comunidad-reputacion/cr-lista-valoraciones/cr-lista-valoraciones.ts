import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { ComunidadService } from '../../../services/ComunidadService';
import { Usuario } from '../../../models/Usuario';
import { ValoracionUsuario } from '../../../models/ValoracionUsuario';
import { Alerta } from '../../shared/alerta/alerta';
import { DialogoConfirmacion } from '../../shared/dialogo-confirmacion/dialogo-confirmacion';

@Component({
  imports: [
    RouterLink, Alerta, DialogoConfirmacion,
    MatButtonModule, MatFormFieldModule, MatInputModule,
    MatPaginatorModule, MatSortModule, MatTableModule,
  ],
  selector: 'app-cr-lista-valoraciones',
  styleUrl: './cr-lista-valoraciones.css',
  templateUrl: './cr-lista-valoraciones.html',
})
export class CrListaValoraciones implements OnInit {
  private comunidadService = inject(ComunidadService);

  usuarios = signal<Usuario[]>([]);
  dataSource = new MatTableDataSource<ValoracionUsuario>([]);
  columnas = ['usuario', 'calificacion', 'tipoExperiencia', 'comentario', 'fecha', 'acciones'];

  cargando = signal(true);
  errorGeneral = signal('');
  exito = signal('');
  valoracionAEliminar = signal<ValoracionUsuario | null>(null);

  // El paginador y el orden existen cuando la tabla ya se dibujó; los conectamos en ese momento
  @ViewChild(MatPaginator) set paginator(p: MatPaginator) {
    this.dataSource.paginator = p;
  }
  @ViewChild(MatSort) set sort(s: MatSort) {
    this.dataSource.sort = s;
  }

  constructor() {
    // Qué texto busca el buscador
    this.dataSource.filterPredicate = (v, filtro) =>
      this.nombreUsuario(v.usuarioEvaluadoId).toLowerCase().includes(filtro) ||
      v.comentario.toLowerCase().includes(filtro) ||
      v.tipoExperiencia.toLowerCase().includes(filtro);

    // Cómo se ordena cada columna (la de usuario ordena por nombre, no por id)
    this.dataSource.sortingDataAccessor = (v, columna) => {
      switch (columna) {
        case 'usuario': return this.nombreUsuario(v.usuarioEvaluadoId).toLowerCase();
        case 'calificacion': return v.calificacion;
        case 'tipoExperiencia': return v.tipoExperiencia;
        case 'comentario': return v.comentario;
        case 'fecha': return v.fecha;
        default: return '';
      }
    };
  }

  ngOnInit(): void {
    forkJoin({
      usuarios: this.comunidadService.getUsuarios(),
      valoraciones: this.comunidadService.getValoracionesHechas(this.comunidadService.usuarioActualId),
    }).subscribe({
      next: (datos) => {
        this.usuarios.set(datos.usuarios);
        this.dataSource.data = datos.valoraciones;
        this.cargando.set(false);
      },
      error: () => {
        this.errorGeneral.set('No se pudieron cargar tus valoraciones. Verifica que el servidor de datos esté activo.');
        this.cargando.set(false);
      },
    });
  }

  buscar(event: Event): void {
    this.dataSource.filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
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
        this.dataSource.data = this.dataSource.data.filter((v) => v.id !== valoracion.id);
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