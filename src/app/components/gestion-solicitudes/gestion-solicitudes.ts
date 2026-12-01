import { Component, computed, signal } from '@angular/core';

type EstadoSolicitud = 'Pendiente' | 'Aceptada' | 'Rechazada' | 'Cancelada' | 'Entregada';
type TipoSolicitud = 'Compra' | 'Donación' | 'Intercambio';
type Bandeja = 'enviadas' | 'recibidas';

interface SolicitudVista {
  id: number;
  libro: string;
  autor: string;
  imagen: string;
  tipo: TipoSolicitud;
  persona: string;
  rolPersona: string;
  mensaje: string;
  fecha: string;
  estado: EstadoSolicitud;
  precio: number;
}

@Component({
  imports: [],
  selector: 'app-gestion-solicitudes',
  styleUrl: './gestion-solicitudes.css',
  templateUrl: './gestion-solicitudes.html',
})
export class GestionSolicitudes {
  bandeja = signal<Bandeja>('recibidas');
  busqueda = signal('');
  filtroEstado = signal('Todos');
  filtroTipo = signal('Todos');
  mostrarFormulario = signal(false);
  solicitudSeleccionada = signal<SolicitudVista | null>(null);

  // Datos de ejemplo para avanzar con la interfaz mientras se integra JSON Server.
  solicitudes = signal<SolicitudVista[]>([
    { id: 1, libro: 'Clean Code', autor: 'Robert C. Martin', imagen: 'https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg', tipo: 'Compra', persona: 'Andrea López', rolPersona: 'Solicitante', mensaje: 'Hola, me interesa mucho el libro. ¿Podríamos coordinar la entrega esta semana?', fecha: '30/11/2026', estado: 'Pendiente', precio: 25 },
    { id: 2, libro: 'El principito', autor: 'Antoine de Saint-Exupéry', imagen: 'https://www.planetadelibros.com.ec/usuaris/libros/fotos/204/original/portada_el-principito-ed-2015_antoine-de-saint-exupery_201511270438.jpg', tipo: 'Donación', persona: 'Carlos Mendoza', rolPersona: 'Solicitante', mensaje: 'Me gustaría recibir este libro para mi hermana pequeña. ¡Muchas gracias!', fecha: '28/11/2026', estado: 'Aceptada', precio: 0 },
    { id: 3, libro: 'Cien años de soledad', autor: 'Gabriel García Márquez', imagen: 'https://images.cdn3.buscalibre.com/fit-in/660x660/b9/d5/b9d5d415d11423d0f9e98074ee6997d9.jpg', tipo: 'Intercambio', persona: 'Diego Vera', rolPersona: 'Solicitante', mensaje: 'Puedo ofrecerte un libro de literatura a cambio. ¿Te interesa?', fecha: '26/11/2026', estado: 'Pendiente', precio: 12.5 },
    { id: 4, libro: 'Matemáticas simplificadas', autor: 'CONAMAT', imagen: 'https://pictures.abebooks.com/isbn/9786073234269-us.jpg', tipo: 'Donación', persona: 'Valeria Torres', rolPersona: 'Solicitante', mensaje: 'Lo necesito para mis estudios. Gracias por compartirlo.', fecha: '24/11/2026', estado: 'Entregada', precio: 0 },
  ]);

  solicitudesFiltradas = computed(() =>this.solicitudes().filter(s => {
    const coincideTexto = `${s.libro} ${s.persona}`.toLowerCase().includes(this.busqueda().toLowerCase());
    const coincideEstado = this.filtroEstado() === 'Todos' || s.estado === this.filtroEstado();
    const coincideTipo = this.filtroTipo() === 'Todos' || s.tipo === this.filtroTipo();
    return coincideTexto && coincideEstado && coincideTipo;
  }));

  pendientes = computed(() => this.solicitudes().filter(s => s.estado === 'Pendiente').length);
  aceptadas = computed(() => this.solicitudes().filter(s => s.estado === 'Aceptada').length);

  cambiarBandeja(bandeja: Bandeja): void { this.bandeja.set(bandeja); }
  nuevaSolicitud(): void { this.mostrarFormulario.set(true); }
  cerrarFormulario(): void { this.mostrarFormulario.set(false); }
  verDetalle(solicitud: SolicitudVista): void { this.solicitudSeleccionada.set(solicitud); }
  cerrarDetalle(): void { this.solicitudSeleccionada.set(null); }

  cambiarEstado(id: number, estado: EstadoSolicitud): void {
    this.solicitudes.update(lista => lista.map(s => s.id === id ? { ...s, estado } : s));
    this.solicitudSeleccionada.update(s => s?.id === id ? { ...s, estado } : s);
  }

  cancelarSolicitud(id: number): void { this.cambiarEstado(id, 'Cancelada'); }
}
