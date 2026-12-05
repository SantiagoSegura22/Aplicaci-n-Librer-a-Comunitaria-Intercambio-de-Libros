import { Component, computed, inject, signal } from '@angular/core';
import { Libro } from '../../models/Libro';
import { AreasT } from '../../models/AreasT';
import { InicioService } from '../../services/InicioService';
import { areasTematicasServices } from '../../services/areasTematicasServices';
import { CrDetalleLibro } from '../shared/cr-detalle-libro/cr-detalle-libro';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CrConfirmar } from '../shared/cr-confirmar-eliminacion/cr-confirmar';

@Component({
  imports: [CrDetalleLibro],
  selector: 'app-gestion-libros',
  styleUrl: './gestion-libros.css',
  templateUrl: './gestion-libros.html',
})
export class GestionLibros {
  private inicioService = inject(InicioService);
  private areasTematicas = inject(areasTematicasServices);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  

  ListaLibros = signal<Libro[]>([]);
  ListarAreas = signal<AreasT[]>([]);
  TextoBusqueda = signal('');

  Libros = computed(() => this.ListaLibros());


  ngOnInit(): void {
    this.inicioService.getLibros().subscribe((data: Libro[]) => {
      this.ListaLibros.set(data);
    })
    this.areasTematicas.getAreas().subscribe((data: AreasT[]) => {
      this.ListarAreas.set(data);
    })
  }

  LibrosFiltrados = computed(() => {
    const texto = this.TextoBusqueda().toLowerCase();

    return this.Libros().filter(libro =>
      libro.titulo.toLowerCase().includes(texto)
    );
  });

  //Controla si se muestra el modal/panel de detalle; inicia en false para mantenerlo oculto
  mostrarDetalle = signal(false);

  //guarda e inidica al componente que puede recibir como objetos un libro o nada
  libroSeleccionado = signal<Libro | null>(null);

  abrirDetalleLibro(libro: Libro): void {
    this.libroSeleccionado.set(libro);
    this.mostrarDetalle.set(true);
  }
  cerrarDetalleLibro(): void {
    this.mostrarDetalle.set(false)
  }

  //Busca en las áreas la que tenga el mismo ID que el libro y devuelve su nombre.
  obtenerAreaTematica(id: number): string {
    const area = this.ListarAreas().find(a => Number(a.id) === Number(id));
    return area ? area.nombre : 'Sin área temática';
  }

  eliminarLibro(libro: Libro): void {
  this.dialog
    .open(CrConfirmar, { data: { titulo: libro.titulo } })
    .afterClosed()
    .subscribe((confirmado: boolean) => {
      if (!confirmado) return;
      this.inicioService.deleteLibro(libro.id).subscribe(() => {
        this.ListaLibros.update((lista) => lista.filter((l) => l.id !== libro.id));
        this.snackBar.open('Libro eliminado', 'OK', { duration: 3000 });
      });
    });
}

  contarLibros(){

   return this.Libros().length;

  }

  contarLibrosEnVenta(){
    let librosVenta = 0; 
    
    for(let i = 0 ; i < this.Libros().length; i++){
      const libroActual = this.Libros()[i];
      if(libroActual.tipoPublicacion == "Venta"){
        librosVenta ++;
      }
    }
    return librosVenta;
  }
  contarLibrosDonados(){
    let librosDonados = 0; 
    
    for(let i = 0 ; i < this.Libros().length; i++){
      const libroActual = this.Libros()[i];
      if(libroActual.tipoPublicacion == "Donación"){
        librosDonados ++;
      }
    }
    return librosDonados;
  }
}