import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CrListaValoraciones } from './cr-lista-valoraciones';

describe('CrListaValoraciones', () => {
  let component: CrListaValoraciones;
  let fixture: ComponentFixture<CrListaValoraciones>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CrListaValoraciones],
    }).compileComponents();

    fixture = TestBed.createComponent(CrListaValoraciones);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
