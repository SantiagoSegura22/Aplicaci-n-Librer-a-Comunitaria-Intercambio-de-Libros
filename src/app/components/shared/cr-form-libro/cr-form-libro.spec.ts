import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CrFormLibro } from './cr-form-libro';

describe('CrFormLibro', () => {
  let component: CrFormLibro;
  let fixture: ComponentFixture<CrFormLibro>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CrFormLibro],
    }).compileComponents();

    fixture = TestBed.createComponent(CrFormLibro);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
