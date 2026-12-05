import { Component, computed, inject, signal } from '@angular/core';
import { Libro } from '../../models/Libro';
import { InicioService } from '../../services/InicioService';
import { areasTematicasServices } from '../../services/areasTematicasServices';
import { AreasT } from '../../models/AreasT';
import { CrDetalleLibro } from '../shared/cr-detalle-libro/cr-detalle-libro';

@Component({
  imports: [CrDetalleLibro],
  selector: 'app-inicio',
  styleUrl: './inicio.css',
  templateUrl: './inicio.html',
})
export class Inicio {
  private inicioService = inject(InicioService);
  private areasTematicas = inject(areasTematicasServices);

  ListaLibros = signal<Libro[]>([]);
  ListarAreas = signal<AreasT[]>([]);

  LibrosDestacados = computed(()=> this.ListaLibros().slice(-4).reverse());

  ngOnInit():void{
    this.inicioService.getLibros().subscribe((data: Libro[])=>{
      this.ListaLibros.set(data);
    })
    this.areasTematicas.getAreas().subscribe((data: AreasT[])=>{
      this.ListarAreas.set(data);
    })
  }

  //Controla si se muestra el modal/panel de detalle; inicia en false para mantenerlo oculto
  mostrarDetalle = signal(false);
  //guarda e inidica al componente que puede recibir como objetos un libro o nada
  libroSeleccionado = signal<Libro | null>(null);

  abrirDetalleLibro(libro: Libro):void{
    this.libroSeleccionado.set(libro);
    this.mostrarDetalle.set(true);
  }
  cerrarDetalleLibro():void{
    this.mostrarDetalle.set(false)
  }
  //Busca en las áreas la que tenga el mismo ID que el libro y devuelve su nombre.
  obtenerAreaTematica(id: number): string {
  const area = this.ListarAreas().find(a => Number(a.id) === Number(id));
  return area ? area.nombre : 'Sin área temática';
}
}
