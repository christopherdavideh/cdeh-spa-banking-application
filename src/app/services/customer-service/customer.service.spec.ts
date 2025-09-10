import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { ClienteService } from './customer.service';
import { Cliente, ClienteResponse } from '../../interface';

describe('ClienteService', () => {
  let service: ClienteService;
  let httpMock: HttpTestingController;

  const mockCliente: Cliente = {
    party: {
      name: 'Test Client',
      gender: 'M',
      age: 30,
      identification: '1234567890',
      address: 'Test Address',
      phone: '0987654321',
    },
    customer: {
      password: 'testpassword',
      status: true,
    },
  };

  const mockClienteResponse: ClienteResponse = {
    id: '123',
    ...mockCliente,
    createdAt: '2023-01-01T00:00:00Z',
    updatedAt: '2023-01-01T00:00:00Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ClienteService],
    });
    service = TestBed.inject(ClienteService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get all clientes', () => {
    const mockClientes: ClienteResponse[] = [mockClienteResponse];

    service.getAllClientes().subscribe((clientes) => {
      expect(clientes).toEqual(mockClientes);
    });

    const req = httpMock.expectOne('http://localhost:8083/api/clientes');
    expect(req.request.method).toBe('GET');
    req.flush(mockClientes);
  });

  it('should get cliente by id', () => {
    const clienteId = '123';

    service.getClienteById(clienteId).subscribe((cliente) => {
      expect(cliente).toEqual(mockClienteResponse);
    });

    const req = httpMock.expectOne(
      `http://localhost:8083/api/clientes/${clienteId}`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockClienteResponse);
  });

  it('should create cliente', () => {
    service.createCliente(mockCliente).subscribe((cliente) => {
      expect(cliente).toEqual(mockClienteResponse);
    });

    const req = httpMock.expectOne('http://localhost:8083/api/clientes');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(mockCliente);
    req.flush(mockClienteResponse);
  });

  it('should update cliente', () => {
    const clienteId = '123';

    service.updateCliente(clienteId, mockCliente).subscribe((cliente) => {
      expect(cliente).toEqual(mockClienteResponse);
    });

    const req = httpMock.expectOne(
      `http://localhost:8083/api/clientes/${clienteId}`
    );
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(mockCliente);
    req.flush(mockClienteResponse);
  });

  it('should delete cliente', () => {
    const clienteId = '123';

    service.deleteCliente(clienteId).subscribe();

    const req = httpMock.expectOne(
      `http://localhost:8083/api/clientes/${clienteId}`
    );
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
