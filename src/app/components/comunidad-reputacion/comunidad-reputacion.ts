import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink} from '@angular/router';
import { forkJoin } from 'rxjs';
import { ComunidadService } from '../../services/ComunidadService';
import { Usuario } from '../../models/Usuario';
import { ValoracionUsuario } from '../../models/ValoracionUsuario';
import { UsuarioReputacion } from '../../models/UsuarioReputacion';
import { CrListaUsuarios } from './cr-lista-usuarios/cr-lista-usuarios';
import { Alerta } from '../shared/alerta/alerta';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  imports: [CrListaUsuarios, Alerta, RouterLink, MatButtonModule, MatFormFieldModule, MatInputModule],
  selector: 'app-comunidad-reputacion',
  styleUrl: './comunidad-reputacion.css',
  templateUrl: './comunidad-reputacion.html',
})
export class ComunidadReputacion implements OnInit {
  private comunidadService = inject(ComunidadService);
  private router = inject(Router);
  usuarios = signal<Usuario[]>([]);
  valoraciones = signal<ValoracionUsuario[]>([]);
  busqueda = signal('');
  cargando = signal(true);
  error = signal('');

  // Une cada usuario con su promedio y cantidad de valoraciones recibidas
  usuariosConReputacion = computed<UsuarioReputacion[]>(() =>
    this.usuarios().map((u) => {
      const recibidas = this.valoraciones().filter((v) => v.usuarioEvaluadoId === u.id);
      const total = recibidas.length;
      const suma = recibidas.reduce((acc, v) => acc + v.calificacion, 0);
      return { ...u, totalValoraciones: total, promedio: total > 0 ? suma / total : 0 };
    })
  );

  // Aplica el buscador por nombre
  usuariosFiltrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    return this.usuariosConReputacion().filter((u) => u.nombre.toLowerCase().includes(texto));
  });

  ngOnInit(): void {
    forkJoin({
      usuarios: this.comunidadService.getUsuarios(),
      valoraciones: this.comunidadService.getValoraciones(),
    }).subscribe({
      next: (datos) => {
        this.usuarios.set(datos.usuarios);
        this.valoraciones.set(datos.valoraciones);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar los usuarios. Verificar que el servidor de datos esté activo.');
        this.cargando.set(false);
      },
    });
  }

  buscar(event: Event): void {
    this.busqueda.set((event.target as HTMLInputElement).value);
  }

  verPerfil(usuario: UsuarioReputacion): void {
  this.router.navigate(['/comunidad-reputacion/usuario', usuario.id]);  }
}