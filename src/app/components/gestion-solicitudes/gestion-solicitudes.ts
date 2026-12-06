import { Component, computed, inject, signal } from '@angular/core';
import { Alerta, TipoAlerta } from '../shared/alerta/alerta';
import { EstadoSolicitud, Solicitud, TipoSolicitud } from '../../models/Solicitud';
import { Libro } from '../../models/Libro';
import { Usuario } from '../../models/Usuario';
import { FormsModule } from '@angular/forms';
import { DialogoConfirmacion } from '../shared/dialogo-confirmacion/dialogo-confirmacion';
import { SolicitudService } from '../../services/SolicitudService';
import { forkJoin, Observable, retry } from 'rxjs';
import { SolicitudVista } from '../../models/SolicitudVista';
import { MatCardContent, MatCard, MatCardTitle, MatCardHeader } from '@angular/material/card';
import { MatHint, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatOption } from '@angular/material/core';
import { MatSelect } from '@angular/material/select';
import { MatInput } from '@angular/material/input';
import { MatButton } from '@angular/material/button';

type Bandeja = 'enviadas' | 'recibidas';
type AccionConfirmacion = 'eliminar' | 'cancelar' | null;


@Component({
  imports: [FormsModule, Alerta, DialogoConfirmacion, MatCardContent, 
    MatCard, MatCardTitle, MatCardHeader, MatHint, MatFormField, MatLabel, 
    MatOption, MatSelect, MatInput, MatButton],
  selector: 'app-gestion-solicitudes',
  styleUrl: './gestion-solicitudes.css',
  standalone: true,
  templateUrl: './gestion-solicitudes.html',
})
export class GestionSolicitudes {
  private readonly solicitudService = inject(SolicitudService);

  usuarioActualId = signal<number | null>(null);

  bandeja = signal<Bandeja>('recibidas');
  busqueda = signal('');
  filtroEstado = signal('Todos');
  filtroTipo = signal('Todos');
  solicitudes = signal<SolicitudVista[]>([]);
  libros = signal<Libro[]>([]);
  usuarios = signal<Usuario[]>([]);
  cargando = signal(false);
  mostrarFormulario = signal(false);
  solicitudSeleccionada = signal<SolicitudVista | null>(null);
  solicitudEditando = signal<SolicitudVista | null>(null);
  alerta = signal<{ tipo: TipoAlerta; mensaje:string} |null>(null);
  dialogoAbierto = signal(false);
  accionConfirmacion = signal<AccionConfirmacion>(null);
  solicitudAccion = signal<SolicitudVista |null>(null)

  formulario: { 
    libroId: number | null; 
    tipoSolicitud: TipoSolicitud | ''; mensaje: string} = {
    libroId:null,
    tipoSolicitud: '',
    mensaje: '',
  };

  readonly tiposSolicitud: TipoSolicitud[] = ['Compra', 'Donación', 'Intercambio'];
  readonly estadosSolicitud: EstadoSolicitud[] = ['Pendiente', 'Aceptada', 'Rechazada', 'Cancelada', 'Entregada'];

  usuarioActual = computed(
    () => this.usuarios().find((usuario) => usuario.id === this.usuarioActualId()) ?? null,
  );

  nombreUsuarioActual = computed(() => this.usuarioActual()?.nombre ?? '');

  solicitudesRelacionadas = computed(() => {
    const usuarioId = this.usuarioActualId();
    if(usuarioId === null) return[];
    return this.solicitudes().filter(
      (solicitud) =>
        solicitud.usuarioPropietarioId === usuarioId ||
        solicitud.usuarioSolicitanteId === usuarioId,
    );
  });

  solicitudesFiltradas = computed(()=>{
    const usuarioId = this.usuarioActualId();
    if(usuarioId === null) return [];
    
    const texto = this.busqueda().trim().toLocaleLowerCase();
    return this.solicitudes().filter((solicitud) => {
      const perteneceBandeja =
        this.bandeja() === 'recibidas'
          ? solicitud.usuarioPropietarioId === usuarioId
          : solicitud.usuarioSolicitanteId === usuarioId;

      const contenido = [
        solicitud.libro.titulo,
        solicitud.libro.autor,
        solicitud.solicitante.nombre,
        solicitud.propietario.nombre,
      ]
        .join(' ')
        .toLocaleLowerCase();

      const coincideTexto = contenido.includes(texto);
      const coincideEstado =
        this.filtroEstado() === 'Todos' || solicitud.estado === this.filtroEstado();
      const coincideTipo =
        this.filtroTipo() === 'Todos' || solicitud.tipoSolicitud === this.filtroTipo();

      return perteneceBandeja && coincideTexto && coincideEstado && coincideTipo;
    });
  });

  pendientes = computed(() => this.solicitudesRelacionadas().filter((solicitud) => solicitud.estado === 'Pendiente').length,);
  aceptadas = computed(() => this.solicitudesRelacionadas().filter((solicitud) => solicitud.estado === 'Aceptada').length,);
  librosDisponibles = computed(() => {
    const usuarioId = this.usuarioActualId();
    if (usuarioId === null) return [];

    return this.libros().filter(
      (libro) =>
        libro.disponibilidad === 'Disponible' &&
        (libro.usuarioId !== usuarioId ||
          libro.id === this.solicitudEditando()?.libroId),
    );
  });
  get libroSeleccionado(): Libro | null {
    const libroId = Number(this.formulario.libroId);
    return this.libros().find((libro) => libro.id === libroId) ?? null;
  }

  get nombrePropietarioSeleccionado(): string {
    const libro = this.libroSeleccionado;
    return this.usuarios().find((usuario) => usuario.id === libro?.usuarioId)?.nombre ?? '';
  }

  constructor(){
    this.cargarDatos();
  }

  cargarDatos(): void {
  this.cargando.set(true);

  forkJoin({
    solicitudes: this.solicitudService.getSolicitudes(),
    libros: this.solicitudService.getLibros(),
    usuarios: this.solicitudService.getusuarios(),
  }).subscribe({
    next: ({ solicitudes, libros, usuarios }) => {

      // Normalizamos los identificadores de usuarios.
      const usuariosNormalizados = usuarios.map(
        (usuario) => ({
          ...usuario,
          id: Number(usuario.id),
        }) as Usuario
      );

      // Normalizamos los identificadores de libros y propietarios.
      const librosNormalizados = libros.map(
        (libro) => ({
          ...libro,
          id: Number(libro.id),
          usuarioId: Number(libro.usuarioId),
        }) as Libro
      );

      // Normalizamos las relaciones de las solicitudes,
      // pero conservamos su ID original.
      const solicitudesNormalizadas = solicitudes.map(
        (solicitud) => ({
          ...solicitud,
          libroId: Number(solicitud.libroId),
          usuarioSolicitanteId: Number(solicitud.usuarioSolicitanteId),
          usuarioPropietarioId: Number(solicitud.usuarioPropietarioId),
        })
      );

      const solicitudesVista = solicitudesNormalizadas.flatMap(
        (solicitud) => {
          const libro = librosNormalizados.find(
            (item) => item.id === solicitud.libroId
          );

          const solicitante = usuariosNormalizados.find(
            (item) => item.id === solicitud.usuarioSolicitanteId
          );

          const propietario = usuariosNormalizados.find(
            (item) => item.id === solicitud.usuarioPropietarioId
          );

          if (
            solicitud.id === undefined ||
            !libro ||
            !solicitante ||
            !propietario
          ) {
            return [];
          }

          return [{
            ...solicitud,
            libro,
            solicitante,
            propietario,
          } as SolicitudVista];
        }
      );

      this.usuarios.set(usuariosNormalizados);
      this.libros.set(librosNormalizados);
      this.solicitudes.set(solicitudesVista);

      const usuarioGuardado = localStorage.getItem('usuarioSolicitudes');

if (usuarioGuardado !== null) {
  const idGuardado = Number(usuarioGuardado);

  const existeUsuario = usuariosNormalizados.some(
    usuario => usuario.id === idGuardado
  );

  if (existeUsuario) {
    this.usuarioActualId.set(idGuardado);
  }
}

this.cargando.set(false);

      this.cargando.set(false);
    },

    error: () => {
      this.cargando.set(false);
      this.mostrarAlerta(
        'error',
        'No se pudieron cargar las solicitudes.'
      );
    },
  });
}

  cambiarUsuarioActual(valor: number | string): void {
  const id = valor === '' ? null : Number(valor);

  this.usuarioActualId.set(id);

  if (id !== null) {
    localStorage.setItem('usuarioSolicitudes', String(id));
  } else {
    localStorage.removeItem('usuarioSolicitudes');
  }

  this.solicitudEditando.set(null);
  this.mostrarFormulario.set(false);
  this.solicitudSeleccionada.set(null);
  this.cerrarConfirmacion();
  this.bandeja.set('recibidas');
}


  cambiarBandeja(bandeja: Bandeja): void {
    this.bandeja.set(bandeja);
    this.busqueda.set('');
    this.filtroEstado.set('Todos');
    this.filtroTipo.set('Todos');
  }

  nuevaSolicitud(): void { 
    if (this.usuarioActualId() === null) {
      this.mostrarAlerta('advertencia', 'Primero selecciona el usuario que realizará la solicitud.');
      return;
    }
    this.solicitudEditando.set(null);
    this.formulario = { libroId: null, tipoSolicitud: '', mensaje: '' };
    this.mostrarFormulario.set(true);
  }

  editarSolicitud(solicitud: SolicitudVista): void {
    if (
      solicitud.estado !== 'Pendiente' ||
      solicitud.usuarioSolicitanteId !== this.usuarioActualId()
    ) {
      return;
    }

    this.solicitudEditando.set(solicitud);
    this.formulario = {
      libroId: solicitud.libroId,
      tipoSolicitud: solicitud.tipoSolicitud,
      mensaje: solicitud.mensaje,
    };
    this.mostrarFormulario.set(true);
  }

  cerrarFormulario(): void { 
    this.mostrarFormulario.set(false);  
    this.solicitudEditando.set(null);
  }

  verDetalle(solicitud: SolicitudVista): void { 
    this.solicitudSeleccionada.set(solicitud); 
  }

  cerrarDetalle(): void { 
    this.solicitudSeleccionada.set(null); 
  }

  guardarSolicitud(): void{
    const usuarioId = this.usuarioActualId();
    const libro = this.libroSeleccionado;
    const tipo = this.formulario.tipoSolicitud;
    const mensaje = this.formulario.mensaje.trim();

    if (usuarioId === null || !libro || !tipo || mensaje.length < 10) {
      this.mostrarAlerta(
        'advertencia',
        'Completa los campos y escribe un mensaje de al menos 10 caracteres.',
      );
      return;
    }
    if (libro.usuarioId === usuarioId) {
      this.mostrarAlerta('advertencia', 'No puedes solicitar un libro que te pertenece.');
      return;
    }

    const solicitudEditando = this.solicitudEditando();
    const solicitud: Solicitud = {
      ...(solicitudEditando ? { id: solicitudEditando.id } : {}),
      libroId: libro.id,
      usuarioSolicitanteId: usuarioId,
      usuarioPropietarioId: libro.usuarioId,
      tipoSolicitud: tipo,
      mensaje,
      estado: solicitudEditando?.estado ?? 'Pendiente',
      fechaSolicitud: solicitudEditando?.fechaSolicitud ?? this.obtenerFechaActual(),
    };

    this.cargando.set(true);
    const peticion =
      solicitudEditando !== null
        ? this.solicitudService.actualizarSolicitud(solicitudEditando.id, solicitud)
        : this.solicitudService.crearSolicitud(solicitud);

    peticion.subscribe({
      next: () => {
        this.cerrarFormulario();
        this.mostrarAlerta('exito', solicitudEditando ? 'La solicitud se actualizó correctamente.' : 'La solicitud se registró correctamente.');
        this.cargarDatos();
      },
      error: () => {
        this.cargando.set(false);
        this.mostrarAlerta('error', 'No se pudo guardar la solicitud. Inténtalo nuevamente.');
      },
    });
  }


  // Devuelve solo los campos que guarda el JSON (sin libro/solicitante/propietario)
  private aSolicitud(solicitud: SolicitudVista, estado: EstadoSolicitud = solicitud.estado): Solicitud {
    return {
      id: solicitud.id,
      libroId: solicitud.libroId,
      usuarioSolicitanteId: solicitud.usuarioSolicitanteId,
      usuarioPropietarioId: solicitud.usuarioPropietarioId,
      tipoSolicitud: solicitud.tipoSolicitud,
      mensaje: solicitud.mensaje,
      estado,
      fechaSolicitud: solicitud.fechaSolicitud,
    };
  }

  cambiarEstado(solicitud: SolicitudVista, estado: EstadoSolicitud): void {
    if (
      solicitud.usuarioPropietarioId !== this.usuarioActualId() ||
      solicitud.id === undefined
    ) {
      return;
    }

    const actualizada: Solicitud = this.aSolicitud(solicitud, estado);

    this.solicitudService.actualizarSolicitud(solicitud.id, actualizada).subscribe({
      next: () => {
        this.mostrarAlerta('exito', `La solicitud cambió al estado ${estado}.`);
        this.cargarDatos();
      },
      error: () => this.mostrarAlerta('error', 'No se pudo actualizar el estado de la solicitud.'),
    });
  }

  solicitarCancelacion(solicitud: SolicitudVista): void {
    if (
      solicitud.usuarioSolicitanteId !== this.usuarioActualId() ||
      solicitud.estado !== 'Pendiente'
    ) {
      return;
    }

    this.solicitudAccion.set(solicitud);
    this.accionConfirmacion.set('cancelar');
    this.dialogoAbierto.set(true);
  }

  solicitarEliminacion(solicitud: SolicitudVista): void {
    if (solicitud.usuarioSolicitanteId !== this.usuarioActualId()) return;

    this.solicitudAccion.set(solicitud);
    this.accionConfirmacion.set('eliminar');
    this.dialogoAbierto.set(true);
  }


  cerrarConfirmacion(): void {
    this.dialogoAbierto.set(false);
    this.accionConfirmacion.set(null);
    this.solicitudAccion.set(null);
  }

  confirmarAccion(): void {
    const solicitud = this.solicitudAccion();
    const accion = this.accionConfirmacion();
    if (!solicitud || solicitud.id === undefined || !accion) return;

    const peticion: Observable<unknown> = accion === 'eliminar'
      ? this.solicitudService.eliminarSolicitud(solicitud.id)
      : this.solicitudService.actualizarSolicitud(solicitud.id, this.aSolicitud(solicitud, 'Cancelada'));

    peticion.subscribe({
      next: () => {
        this.cerrarConfirmacion();
        this.mostrarAlerta('exito', accion === 'eliminar' ? 'La solicitud se eliminó correctamente.' : 'La solicitud fue cancelada.');
        this.cargarDatos();
      },
      error: () => {
        this.cerrarConfirmacion();
        this.mostrarAlerta('error', accion === 'eliminar' ? 'No se pudo eliminar la solicitud.' : 'No se pudo cancelar la solicitud.');
      },
    });
  }

  private obtenerFechaActual(): string {
    const fecha = new Date();
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  }

  mostrarAlerta(tipo: TipoAlerta, mensaje: string): void { this.alerta.set({ tipo, mensaje });
    
  }

  cerrarAlerta(): void {
    this.alerta.set(null)
  }
}
