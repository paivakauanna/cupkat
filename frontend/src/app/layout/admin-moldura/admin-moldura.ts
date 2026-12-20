import { Component, DestroyRef, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AdminService } from '../../admin/admin';
import { ContaService } from '../../conta/conta';

// A "moldura" do painel admin: menu na lateral (no celular, em cima) e a página ao lado
@Component({
  selector: 'app-admin-moldura',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-moldura.html',
  styleUrl: './admin-moldura.scss'
})
export class AdminMoldura {
  protected readonly admin = inject(AdminService);
  protected readonly contas = inject(ContaService);
  private readonly router = inject(Router);

  protected readonly resumo = computed(() => (this.admin.resumo.hasValue() ? this.admin.resumo.value() : undefined));

  constructor() {
    // Os contadores do menu se atualizam sozinhos a cada 20 segundos
    const timer = setInterval(() => this.admin.resumo.reload(), 20_000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected iniciais(nome: string): string {
    return nome.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');
  }

  protected async sair(): Promise<void> {
    await this.contas.sair();
    this.router.navigateByUrl('/entrar');
  }
}
