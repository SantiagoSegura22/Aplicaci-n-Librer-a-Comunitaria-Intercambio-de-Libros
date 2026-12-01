import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CrPerfilUsuario } from './cr-perfil-usuario';

describe('CrPerfilUsuario', () => {
  let component: CrPerfilUsuario;
  let fixture: ComponentFixture<CrPerfilUsuario>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CrPerfilUsuario],
    }).compileComponents();

    fixture = TestBed.createComponent(CrPerfilUsuario);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
