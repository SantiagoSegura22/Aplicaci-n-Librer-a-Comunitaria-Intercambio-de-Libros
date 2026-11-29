import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CrDetalleLibro } from './cr-detalle-libro';

describe('CrDetalleLibro', () => {
  let component: CrDetalleLibro;
  let fixture: ComponentFixture<CrDetalleLibro>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CrDetalleLibro],
    }).compileComponents();

    fixture = TestBed.createComponent(CrDetalleLibro);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
