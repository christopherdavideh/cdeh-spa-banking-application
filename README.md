# 🏦 Banking Application - SPA

Una aplicación bancaria completa desarrollada en Angular 17 con arquitectura modular y componentes reutilizables.

## 📋 Descripción

Sistema de gestión bancaria que permite administrar clientes, cuentas, movimientos y generar reportes. Desarrollado siguiendo principios SOLID, Clean Code y buenas prácticas de Angular.

## 🚀 Características

### ✨ Funcionalidades Principales

- **Gestión de Clientes**: CRUD completo con validaciones
- **Gestión de Cuentas**: Creación y administración de cuentas bancarias
- **Movimientos**: Registro de transacciones (depósitos/retiros)
- **Reportes**: Visualización y exportación de reportes en PDF
- **Búsqueda**: Funcionalidad de búsqueda rápida en todas las tablas

### 🎨 Características Técnicas

- **Responsive Design**: Adaptado para dispositivos móviles y desktop
- **Componentes Reutilizables**: Botones, inputs, tablas, sidebar, modales
- **Arquitectura Modular**: Separación clara de responsabilidades
- **Validaciones**: Validaciones robustas en formularios
- **Testing**: Pruebas unitarias implementadas
- **Sin Frameworks de UI**: CSS puro sin Bootstrap, Material, etc.

## 🏗️ Arquitectura del Proyecto

```
src/app/
├── core/                     # Servicios y modelos centrales
│   ├── models/              # Interfaces y tipos
│   ├── services/            # Servicios HTTP y lógica de negocio
│   ├── utils/               # Utilidades y helpers
│   └── guards/              # Guards de rutas
├── shared/                  # Componentes reutilizables
│   └── components/          # Componentes compartidos
│       ├── button/          # Componente botón
│       ├── input/           # Componente input
│       ├── table/           # Componente tabla
│       ├── sidebar/         # Componente sidebar
│       ├── modal/           # Componente modal
│       └── notification/    # Componente notificaciones
├── features/                # Módulos de características
│   ├── clientes/            # Gestión de clientes
│   ├── cuentas/             # Gestión de cuentas
│   ├── movimientos/         # Gestión de movimientos
│   └── reportes/            # Módulo de reportes
└── app.component.*          # Componente principal
```

## 🛠️ Tecnologías Utilizadas

- **Angular 17**: Framework principal
- **TypeScript**: Lenguaje de programación
- **RxJS**: Programación reactiva
- **SCSS**: Preprocesador CSS
- **Jasmine/Karma**: Testing framework
- **Angular CLI**: Herramientas de desarrollo

## ⚙️ Instalación y Configuración

### Prerrequisitos

- Node.js (v18 o superior)
- npm o yarn
- Angular CLI

### Instalación

1. **Clonar el repositorio**
   ```bash
   git clone <repository-url>
   cd cdeh-spa-banking-application
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   # o
   yarn install
   ```

3. **Configurar API Backend**
   
   Asegúrate de que el backend esté ejecutándose en `http://localhost:8083`
   
   Los endpoints utilizados son:
   - `GET/POST/PUT/DELETE /api/clientes`
   - `GET/POST/PUT/DELETE /api/cuentas`
   - `GET/POST/PUT/DELETE /api/movimientos`

4. **Ejecutar la aplicación**
   ```bash
   npm start
   # o
   yarn start
   ```

5. **Abrir en el navegador**
   ```
   http://localhost:4200
   ```

## 🧪 Testing

### Ejecutar todas las pruebas
```bash
npm test
# o
yarn test
```

### Ejecutar pruebas en modo CI
```bash
npm run test:ci
# o
yarn test:ci
```

### Cobertura de código
```bash
npm run test:coverage
# o
yarn test:coverage
```

## 📊 API Endpoints

La aplicación consume los siguientes endpoints:

### Clientes
- `GET /api/clientes` - Obtener todos los clientes
- `GET /api/clientes/{id}` - Obtener cliente por ID
- `POST /api/clientes` - Crear nuevo cliente
- `PUT /api/clientes/{id}` - Actualizar cliente
- `DELETE /api/clientes/{id}` - Eliminar cliente

### Cuentas
- `GET /api/cuentas` - Obtener todas las cuentas
- `GET /api/cuentas/{id}` - Obtener cuenta por ID
- `GET /api/cuentas/number/{numero}` - Obtener cuenta por número
- `GET /api/cuentas/customer/{customerId}` - Obtener cuentas por cliente
- `POST /api/cuentas` - Crear nueva cuenta
- `PUT /api/cuentas/{id}` - Actualizar cuenta
- `PATCH /api/cuentas/{numero}/balance` - Actualizar saldo
- `DELETE /api/cuentas/{id}` - Eliminar cuenta

### Movimientos
- `GET /api/movimientos` - Obtener todos los movimientos
- `GET /api/movimientos/{id}` - Obtener movimiento por ID
- `GET /api/movimientos/customer/{customerId}/account/{accountNumber}` - Obtener por cliente y cuenta
- `POST /api/movimientos` - Crear nuevo movimiento
- `PUT /api/movimientos/{id}` - Actualizar movimiento
- `DELETE /api/movimientos/{id}` - Eliminar movimiento

## 🎨 Componentes Reutilizables

### ButtonComponent
```typescript
<app-button 
  variant="primary|secondary|success|danger|outline"
  size="sm|md|lg"
  [disabled]="false"
  (clicked)="handleClick()">
  Texto del botón
</app-button>
```

### InputComponent
```typescript
<app-input
  label="Etiqueta"
  type="text|email|password|number|tel"
  placeholder="Placeholder"
  [errorMessage]="errorMessage"
  formControlName="fieldName">
</app-input>
```

### TableComponent
```typescript
<app-table
  [data]="datos"
  [columns]="columnas"
  [actions]="acciones"
  [searchable]="true">
</app-table>
```

### ModalComponent
```typescript
<app-modal
  [isOpen]="isModalOpen"
  title="Título del Modal"
  size="sm|md|lg|xl"
  (closed)="onModalClose()">
  <p>Contenido del modal</p>
  <div slot="footer">
    <app-button>Cerrar</app-button>
  </div>
</app-modal>
```

## 📱 Responsive Design

La aplicación es completamente responsive:

- **Desktop**: Layout completo con sidebar expandido
- **Tablet**: Sidebar colapsable
- **Mobile**: Sidebar oculto con navegación adaptada

## 🔐 Validaciones Implementadas

### Cliente
- Nombre: Requerido, mínimo 2 caracteres
- Identificación: Validación de cédula ecuatoriana
- Edad: Entre 18 y 100 años
- Teléfono: Formato de 10 dígitos
- Email: Formato de email válido

### Cuenta
- Cliente: Requerido
- Tipo de cuenta: Requerido (Ahorro/Corriente)
- Saldo inicial: Mínimo $0

### Movimiento
- Cliente: Requerido
- Cuenta: Requerida
- Monto: Formato numérico válido

## 📄 Generación de Reportes PDF

Los reportes incluyen:
- Filtros aplicados
- Resumen ejecutivo (totales, depósitos, retiros)
- Detalle de transacciones
- Información del cliente y cuenta

## 🧪 Pruebas Unitarias

### Cobertura de Testing

- **Componentes**: Pruebas de renderizado y lógica
- **Servicios**: Pruebas de llamadas HTTP
- **Utilidades**: Pruebas de validaciones
- **Pipes**: Pruebas de transformación de datos

### Ejemplos de Tests

```typescript
// Test de componente
it('should emit clicked event when clicked', () => {
  spyOn(component.clicked, 'emit');
  const button = fixture.nativeElement.querySelector('button');
  button.click();
  expect(component.clicked.emit).toHaveBeenCalled();
});

// Test de servicio
it('should create cliente', () => {
  service.createCliente(mockCliente).subscribe(cliente => {
    expect(cliente).toEqual(mockClienteResponse);
  });
  const req = httpMock.expectOne('/api/clientes');
  expect(req.request.method).toBe('POST');
});
```

## 🚀 Deployment

### Build para Producción
```bash
npm run build
# o
yarn build
```

### Variables de Entorno
Configurar en `src/environments/`:
- `environment.ts` (desarrollo)
- `environment.prod.ts` (producción)

## 👥 Contribución

1. Fork el proyecto
2. Crear una rama para la feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit los cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crear un Pull Request

## 📝 Notas Técnicas

### Principios SOLID Aplicados

- **S**: Cada componente tiene una responsabilidad única
- **O**: Componentes abiertos para extensión, cerrados para modificación
- **L**: Los componentes hijos pueden sustituir a los padres
- **I**: Interfaces específicas en lugar de interfaces generales
- **D**: Dependencia de abstracciones, no de implementaciones concretas

### Clean Code Practices

- Nombres descriptivos y claros
- Funciones pequeñas y enfocadas
- Separación de responsabilidades
- Código autodocumentado
- Consistencia en el estilo

## 🐛 Troubleshooting

### Problemas Comunes

1. **Error de CORS**: Configurar el backend para permitir `http://localhost:4200`
2. **Puerto ocupado**: Cambiar puerto con `ng serve --port 4201`
3. **Dependencias**: Eliminar `node_modules` y reinstalar

## 📞 Soporte

Para preguntas o problemas:
- Crear un issue en el repositorio
- Contactar al equipo de desarrollo

---

**Desarrollado con ❤️ usando Angular 17**
