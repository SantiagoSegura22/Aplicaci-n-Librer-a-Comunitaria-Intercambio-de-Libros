import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CrConfirmar } from './cr-confirmar';

describe('CrConfirmar', () => {
  let component: CrConfirmar;
  let fixture: ComponentFixture<CrConfirmar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CrConfirmar],
    }).compileComponents();

    fixture = TestBed.createComponent(CrConfirmar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
