import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ButtonComponent } from './button.component';

describe('ButtonComponent', () => {
  let component: ButtonComponent;
  let fixture: ComponentFixture<ButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ButtonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit clicked event when clicked', () => {
    spyOn(component.clicked, 'emit');

    const button = fixture.nativeElement.querySelector('button');
    button.click();

    expect(component.clicked.emit).toHaveBeenCalled();
  });

  it('should not emit clicked event when disabled', () => {
    component.disabled = true;
    fixture.detectChanges();

    spyOn(component.clicked, 'emit');

    const button = fixture.nativeElement.querySelector('button');
    button.click();

    expect(component.clicked.emit).not.toHaveBeenCalled();
  });

  it('should apply correct CSS classes based on variant', () => {
    component.variant = 'danger';
    component.size = 'lg';
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button');

    expect(button.classList).toContain('btn');
    expect(button.classList).toContain('btn-danger');
    expect(button.classList).toContain('btn-lg');
  });

  it('should set disabled attribute when disabled is true', () => {
    component.disabled = true;
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button');

    expect(button.disabled).toBe(true);
  });
});
