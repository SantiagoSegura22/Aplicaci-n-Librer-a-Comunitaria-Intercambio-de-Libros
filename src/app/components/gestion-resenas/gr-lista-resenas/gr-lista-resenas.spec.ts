import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GrListaResenas } from './gr-lista-resenas';

describe('GrListaResenas', () => {
  let component: GrListaResenas;
  let fixture: ComponentFixture<GrListaResenas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GrListaResenas],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(GrListaResenas);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
