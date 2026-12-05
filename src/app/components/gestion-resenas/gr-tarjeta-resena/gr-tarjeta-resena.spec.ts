import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GrTarjetaResena } from './gr-tarjeta-resena';

describe('GrTarjetaResena', () => {
  let component: GrTarjetaResena;
  let fixture: ComponentFixture<GrTarjetaResena>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GrTarjetaResena],
    }).compileComponents();

    fixture = TestBed.createComponent(GrTarjetaResena);
    component = fixture.componentInstance;
    component.resena = {
      id: 1,
      libroId: 1,
      usuarioId: 2,
      calificacion: 5,
      titulo: 'Prueba',
      comentario: 'Comentario de prueba suficiente',
      fecha: '2026-10-25',
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
