import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

// A conta do cliente, como o backend devolve (GET /api/me)
export interface Conta {
  name: string;
  email: string;
  phone: string;
  address: Endereco | null;
  emailUpdates: boolean;
  smsUpdates: boolean;
  marketing: boolean;
  stamps: number; // carimbos do Cartão Ronron (0 a 9)
  admin: boolean; // equipe da loja: vê o link do painel
}

export interface Endereco {
  postcode: string;
  street: string;
  complement: string | null;
  city: string;
}

export interface NovaConta {
  name: string;
  email: string;
  phone: string;
  password: string;
  acceptTerms: boolean;
  marketing: boolean;
}

// Quem está logado. A sessão fica num cookie que o JavaScript não lê:
// para saber se está logado, a gente pergunta ao backend (GET /api/me).
@Injectable({ providedIn: 'root' })
export class ContaService {
  private readonly http = inject(HttpClient);

  // undefined = ainda não sabemos · null = ninguém logado
  readonly conta = signal<Conta | null | undefined>(undefined);

  async carregar(): Promise<Conta | null> {
    try {
      this.conta.set(await firstValueFrom(this.http.get<Conta>('/api/me')));
    } catch {
      this.conta.set(null); // 401: não está logado
    }
    return this.conta()!;
  }

  async entrar(email: string, password: string, remember: boolean): Promise<void> {
    this.conta.set(await firstValueFrom(this.http.post<Conta>('/api/auth/login', { email, password, remember })));
  }

  async criar(dados: NovaConta): Promise<void> {
    this.conta.set(await firstValueFrom(this.http.post<Conta>('/api/auth/register', dados)));
  }

  async sair(): Promise<void> {
    await firstValueFrom(this.http.post('/api/auth/logout', null));
    this.conta.set(null);
  }

  // parte: 'profile', 'address' ou 'notifications'
  async salvar(parte: 'profile' | 'address' | 'notifications', dados: object): Promise<void> {
    this.conta.set(await firstValueFrom(this.http.put<Conta>(`/api/me/${parte}`, dados)));
  }
}

// Páginas da conta: sem login, vai para "Entrar" e volta depois
export const precisaDeLogin: CanActivateFn = async (_rota, estado) => {
  // inject() só funciona antes do primeiro "await"
  const contas = inject(ContaService);
  const router = inject(Router);
  const conta = await contas.carregar();
  return conta ? true : router.createUrlTree(['/entrar'], { queryParams: { voltar: estado.url } });
};

// Uma linha de "Meus pedidos" (GET /api/me/orders)
export interface ResumoPedido {
  code: string;
  createdAt: string;
  items: string;
  total: number;
  currency: 'BRL' | 'EUR';
  status: 'pending' | 'paid' | 'failed' | 'canceled' | 'expired';
}
