import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IdiomaService } from '../../i18n/idioma';

// Um favorito é uma foto que também leva para a página do produto.
// Os nomes são da marca, então não mudam com o idioma.
interface Favorito {
  arquivo: string;
  nome: string;
  slug: string; // o "nome de endereço" do produto: /produto/cinnamon-roll-mia
}

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home {
  // Os textos (inclusive as descrições das fotos) vêm do idioma escolhido
  protected readonly i18n = inject(IdiomaService);

  // Quantas vezes as palavras da faixa se repetem em cada metade
  protected readonly repeticoes = [1, 2, 3, 4, 5, 6];

  // Fotos do "Um dia na Cupkat" (em public/img); a descrição de cada uma está em textos.ts
  protected readonly fotosDoDia = ['dia1.jpg', 'dia2.jpg', 'dia3.jpg', 'dia4.jpg', 'dia5.jpg', 'dia6.jpg'];

  protected readonly favoritos: Favorito[] = [
    { arquivo: 'fav1.jpg', nome: 'Latte Ronron', slug: 'latte-ronron' },
    { arquivo: 'fav2.jpg', nome: 'Frajola Gelado', slug: 'frajola-gelado' },
    { arquivo: 'fav3.jpg', nome: 'Croissant Solzinho', slug: 'croissant-solzinho' },
    { arquivo: 'fav4.jpg', nome: 'Cinnamon Roll Mia', slug: 'cinnamon-roll-mia' },
    { arquivo: 'fav5.jpg', nome: 'Bigode de Morango', slug: 'bigode-de-morango' },
  ];
}
