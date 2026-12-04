import { Component, computed, inject, signal } from '@angular/core';
import { Alerta, TipoAlerta } from '../shared/alerta/alerta';
import { EstadoSolicitud, Solicitud, TipoSolicitud } from '../../models/Solicitud';
import { Libro } from '../../models/Libro';
import { Usuario } from '../../models/Usuario';
import { FormsModule } from '@angular/forms';
import { DialogoConfirmacion } from '../shared/dialogo-confirmacion/dialogo-confirmacion';
import { SolicitudService } from '../../services/SolicitudService';
import { forkJoin } from 'rxjs';

type Bandeja = 'enviadas' | 'recibidas';
type AccionConfirmacion = 'eliminar' | 'cancelar' | null;

interface SolicitudVista extends Solicitud{
  id: number;
  libro: Libro;
  solicitante: Usuario;
  propietario: Usuario;
}

@Component({
  imports: [FormsModule, Alerta, DialogoConfirmacion],
  selector: 'app-gestion-solicitudes',
  styleUrl: './gestion-solicitudes.css',
  standalone: true,
  templateUrl: './gestion-solicitudes.html',
})
export class GestionSolicitudes {
  private solicitudService = inject(SolicitudService);

  readonly usuarioActualId = 4;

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

  formulario: { libroId: number | null; tipoSolicitud: TipoSolicitud | ''; mensaje: string} = {
    libroId:null,
    tipoSolicitud: '',
    mensaje: '',
  };

  readonly tiposSolicitud: TipoSolicitud[] = ['Compra', 'Donación', 'Intercambio'];
  readonly estadosSolicitud: EstadoSolicitud[] = ['Pendiente', 'Aceptada', 'Rechazada', 'Cancelada', 'Entregada'];

  solicitudesFiltradas = computed(()=>{
    const texto = this.busqueda().trim().toLocaleLowerCase();
    return this.solicitudes().filter(s =>{
      const perteneceBandeja = this.bandeja() === 'recibidas'
      ? s.usuarioPropietarioId === this.usuarioActualId
      : s.usuarioSolicitanteId === this.usuarioActualId;
      const coincideTexto = `${s.libro.titulo} ${s.libro.autor} ${s.solicitante.nombre} ${s.propietario.nombre}`.toLocaleLowerCase().includes(texto);
      const coincideEstado = this.filtroEstado() === 'Todos' || s.estado === this.filtroEstado();
      const coincideTipo = this.filtroTipo() === 'Todos' || s.tipoSolicitud === this.filtroTipo();
      return perteneceBandeja && coincideTexto && coincideEstado && coincideTipo;
    });
  });

  solicitudesRelacionadas = computed(() => this.solicitudes().filter(s => s.usuarioPropietarioId === this.usuarioActualId || s.usuarioSolicitanteId === this.usuarioActualId));
  pendientes = computed(() => this.solicitudesRelacionadas().filter(s => s.estado === 'Pendiente').length);
  aceptadas = computed(() => this.solicitudesRelacionadas().filter(s => s.estado === 'Aceptada').length);
  librosDisponibles = computed(() => this.libros().filter(l => l.disponibilidad === 'Disponible' && l.usuarioId !== this.usuarioActualId));
  libroSeleccionado = computed(() => this.libros().find(l => l.id === Number(this.formulario.libroId)) ?? null);
  nombreUsuarioActual = computed(() =>  this.usuarios().find(u => u.id === this.usuarioActualId)?.nombre ?? 'Emily Villon');
  nombrePropietarioSeleccionado = computed(() =>{
    const libro = this.libroSeleccionado();
    return this.usuarios().find(u => u.id === libro?.usuarioId)?.nombre ?? '';
  });

  constructor(){
    this.cargarDatos();
  }

  cargarDatos():void{
    this.cargando.set(true);
    forkJoin({
      solicitudes: this.solicitudService.getSolicitudes(),
      libros: this.solicitudService.getLibros(),
      usuarios: this.solicitudService.getusuarios(),
    }).subscribe({
      next: ({ solicitudes, libros, usuarios}) =>{
        this.libros.set(libros);
        this.usuarios.set(usuarios);
        this.solicitudes.set(solicitudes.map(s => {
          const libro = libros.find(l => l.id === s.libroId);
          const solicitante = usuarios.find (u => u.id === s.usuarioSolicitanteId);
          const propietario = usuarios.find(u => u.id === s.usuarioPropietarioId);
          if(!libro || !solicitante || !propietario || s.id === undefined) return null;
          return {...s, id: s.id, libro, solicitante, propietario } as SolicitudVista;
        }).filter((s): s is SolicitudVista => s !== null));
        this.cargando.set(false);
      },
      error: () => {
        this.cargando.set(false);
        this.mostrarAlerta('error', 'No se pudieron cargar las solicitudes.');
      },
    });
  }

  cambiarBandeja(bandeja: Bandeja): void { this.bandeja.set(bandeja); }
  nuevaSolicitud(): void { 
    this.solicitudEditando.set(null);
    this.formulario = { libroId: null, tipoSolicitud: '', mensaje: ''};
    this.mostrarFormulario.set(true);
  }

  editarSolicitud(solicitud: SolicitudVista): void{
    if(solicitud.estado !== 'Pendiente' || solicitud.usuarioSolicitanteId !== this.usuarioActualId) return;
    this.solicitudEditando.set(solicitud);
    this.formulario = { libroId: solicitud.libroId, tipoSolicitud: solicitud.tipoSolicitud, mensaje: solicitud.mensaje};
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

  }

  cambiarEstado(id: number, estado: EstadoSolicitud): void {
    
  }

  solicitarCancelacion(): void{

  }

  solicitarEliminacion(): void{

  }


  cerrarConfirmacion(): void {

  }

  confirmarAccion(): void {

  }

  mostrarAlerta(tipo: TipoAlerta, mensaje: string): void { this.alerta.set({ tipo, mensaje });
    
  }

  cerrarAlerta(): void {

  }
}
