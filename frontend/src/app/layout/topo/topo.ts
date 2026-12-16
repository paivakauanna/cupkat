import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-topo',
  imports: [RouterLink],
  templateUrl: './topo.html',
  styleUrl: './topo.scss'
})
export class Topo {
  // Os idiomas ainda não trocam o texto: isso entra no passo de idiomas
  protected readonly idiomas = ['PT', 'EN', 'ES', 'NL'];
  protected readonly idiomaAtual = signal('PT');

  // Quantidade de itens na sacola (vai vir da sacola de verdade na Etapa 3)
  protected readonly itensNaSacola = signal(0);
}
