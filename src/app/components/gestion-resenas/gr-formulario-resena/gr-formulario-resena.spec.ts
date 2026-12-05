import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GrFormularioResena } from './gr-formulario-resena';

describe('GrFormularioResena', () => {
  let component: GrFormularioResena;
  let fixture: ComponentFixture<GrFormularioResena>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GrFormularioResena],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(GrFormularioResena);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
