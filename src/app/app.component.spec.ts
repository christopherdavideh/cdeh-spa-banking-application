import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have the 'cdeh-spa-banking-application' title`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('cdeh-spa-banking-application');
  });

  it('should render sidebar with navigation items', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-sidebar')).toBeTruthy();
  });

  it('should have correct sidebar items', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    expect(app.sidebarItems).toHaveSize(4);
    expect(app.sidebarItems[0].label).toBe('Clientes');
    expect(app.sidebarItems[1].label).toBe('Cuentas');
    expect(app.sidebarItems[2].label).toBe('Movimientos');
    expect(app.sidebarItems[3].label).toBe('Reportes');
  });

  it('should toggle sidebar when onSidebarToggle is called', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    expect(app.sidebarCollapsed).toBe(false);

    app.onSidebarToggle(true);
    expect(app.sidebarCollapsed).toBe(true);

    app.onSidebarToggle(false);
    expect(app.sidebarCollapsed).toBe(false);
  });
});
