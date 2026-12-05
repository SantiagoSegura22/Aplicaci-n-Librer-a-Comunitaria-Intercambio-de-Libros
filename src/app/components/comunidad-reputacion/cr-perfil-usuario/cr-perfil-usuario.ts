import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ComunidadService } from '../../../services/ComunidadService';
import { Usuario } from '../../../models/Usuario';
import { Libro } from '../../../models/Libro';
import { ValoracionUsuario } from '../../../models/ValoracionUsuario';
import { Alerta } from '../../shared/alerta/alerta';
import { DialogoConfirmacion } from '../../shared/dialogo-confirmacion/dialogo-confirmacion';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';

@Component({
  imports: [RouterLink, Alerta, DialogoConfirmacion, MatCardModule, MatButtonModule],
  selector: 'app-cr-perfil-usuario',
  styleUrl: './cr-perfil-usuario.css',
  templateUrl: './cr-perfil-usuario.html',
})
export class CrPerfilUsuario implements OnInit {
  private route = inject(ActivatedRoute);
  private comunidadService = inject(ComunidadService);

  usuario = signal<Usuario | null>(null);
  libros = signal<Libro[]>([]);
  valoraciones = signal<ValoracionUsuario[]>([]);
  usuarios = signal<Usuario[]>([]); // para mostrar el nombre de quien valoró
  cargando = signal(true);
  error = signal('');
  exito = signal('');
  valoracionAEliminar = signal<ValoracionUsuario | null>(null);

  totalValoraciones = computed(() => this.valoraciones().length);

  promedio = computed(() => {
    const total = this.valoraciones().length;
    if (total === 0) return 0;
    const suma = this.valoraciones().reduce((acc, v) => acc + v.calificacion, 0);
    return suma / total;
  });

  ngOnInit(): void {
    // Lee el número que viene en la dirección: /comunidad-reputacion/usuario/3
    const id = Number(this.route.snapshot.paramMap.get('id'));

    forkJoin({
      usuario: this.comunidadService.getUsuario(id),
      libros: this.comunidadService.getLibrosDeUsuario(id),
      valoraciones: this.comunidadService.getValoracionesRecibidas(id),
      usuarios: this.comunidadService.getUsuarios(),
    }).subscribe({
      next: (datos) => {
        this.usuario.set(datos.usuario);
        this.libros.set(datos.libros);
        this.valoraciones.set(datos.valoraciones);
        this.usuarios.set(datos.usuarios);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se encontró el usuario o no se pudo cargar su perfil.');
        this.cargando.set(false);
      },
    });
  }

  nombreUsuario(id: number): string {
    return this.usuarios().find((u) => u.id === id)?.nombre ?? 'Usuario desconocido';
  }

  estrellas(valor: number): string {
    const llenas = Math.round(valor);
    return '★'.repeat(llenas) + '☆'.repeat(5 - llenas);
  }

  esMia(v: ValoracionUsuario): boolean {
  return v.usuarioEvaluadorId === this.comunidadService.usuarioActualId;
}

confirmarEliminar(): void {
  const valoracion = this.valoracionAEliminar();
  if (!valoracion || valoracion.id === undefined) return;

  this.exito.set('');
  this.comunidadService.eliminarValoracion(valoracion.id).subscribe({
    next: () => {
      this.valoraciones.update((lista) => lista.filter((v) => v.id !== valoracion.id));
      this.valoracionAEliminar.set(null);
      this.exito.set('Valoración eliminada correctamente.');
    },
    error: () => {
      this.valoracionAEliminar.set(null);
      this.error.set('No se pudo eliminar la valoración. Intenta de nuevo.');
    },
  });
}
}