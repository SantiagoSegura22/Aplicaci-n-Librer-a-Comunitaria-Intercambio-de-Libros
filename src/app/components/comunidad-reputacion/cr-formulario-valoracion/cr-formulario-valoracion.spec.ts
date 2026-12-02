import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CrFormularioValoracion } from './cr-formulario-valoracion';

describe('CrFormularioValoracion', () => {
  let component: CrFormularioValoracion;
  let fixture: ComponentFixture<CrFormularioValoracion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CrFormularioValoracion],
    }).compileComponents();

    fixture = TestBed.createComponent(CrFormularioValoracion);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
