import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GestionResenas } from './gestion-resenas';

describe('GestionResenas', () => {
  let component: GestionResenas;
  let fixture: ComponentFixture<GestionResenas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GestionResenas],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(GestionResenas);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
