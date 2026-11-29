import { Component, computed, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Libro } from '../../models/Libro';
import { AreasT } from '../../models/AreasT';
import { InicioService } from '../../services/InicioService';
import { areasTematicasServices } from '../../services/areasTematicasServices';

@Component({
  imports: [],
  selector: 'app-gestion-libros',
  styleUrl: './gestion-libros.css',
  templateUrl: './gestion-libros.html',
})
export class GestionLibros {
    private inicioService = inject(InicioService);
  private areasTematicas = inject(areasTematicasServices);

  ListaLibros = signal<Libro[]>([]);
  ListarAreas = signal<AreasT[]>([]);

  Libros = computed(()=> this.ListaLibros());

  ngOnInit():void{
    this.inicioService.getLibros().subscribe((data: Libro[])=>{
      this.ListaLibros.set(data);
    })
    this.areasTematicas.getAreas().subscribe((data: AreasT[])=>{
      this.ListarAreas.set(data);
    })
  }


}
