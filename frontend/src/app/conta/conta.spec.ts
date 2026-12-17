import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, RouterStateSnapshot, UrlTree } from '@angular/router';
import { ContaService, precisaDeLogin } from './conta';

describe('ContaService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    });
  });

  it('sem login (401), manda para Entrar guardando a página de volta', async () => {
    const resultado = TestBed.runInInjectionContext(() =>
      precisaDeLogin({} as ActivatedRouteSnapshot, { url: '/conta' } as RouterStateSnapshot)
    ) as Promise<boolean | UrlTree>;
    TestBed.inject(HttpTestingController).expectOne('/api/me').flush(null, { status: 401, statusText: 'Unauthorized' });
    const destino = await resultado;
    expect(destino.toString()).toBe('/entrar?voltar=%2Fconta');
    expect(TestBed.inject(ContaService).conta()).toBeNull();
  });

  it('logada, deixa entrar', async () => {
    const resultado = TestBed.runInInjectionContext(() =>
      precisaDeLogin({} as ActivatedRouteSnapshot, { url: '/conta' } as RouterStateSnapshot)
    ) as Promise<boolean | UrlTree>;
    TestBed.inject(HttpTestingController).expectOne('/api/me').flush({ name: 'Ana', email: 'ana@example.com' });
    expect(await resultado).toBe(true);
  });
});
