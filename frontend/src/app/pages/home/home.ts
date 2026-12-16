import { Component } from '@angular/core';

// Cada foto tem o nome do arquivo (em public/img) e uma descrição para leitores de tela
interface Foto {
  arquivo: string;
  descricao: string;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home {
  protected readonly palavrasDaFaixa =
    'cupkat · café · cupcake · carinho · miau · cupkat · café · cupcake · carinho · miau · ';

  protected readonly fotosDoDia: Foto[] = [
    { arquivo: 'dia1.jpg', descricao: 'Cupcakes e cookies na mesa' },
    { arquivo: 'dia2.jpg', descricao: 'Latte e café gelado' },
    { arquivo: 'dia3.jpg', descricao: 'Croissants e café gelado' },
    { arquivo: 'dia4.jpg', descricao: 'Fatia de bolo com frutas vermelhas' },
    { arquivo: 'dia5.jpg', descricao: 'Embalagens desenhadas à mão' },
    { arquivo: 'dia6.jpg', descricao: 'Barista servindo café gelado' },
  ];

  protected readonly favoritos: Foto[] = [
    { arquivo: 'fav1.jpg', descricao: 'Latte e café gelado' },
    { arquivo: 'fav2.jpg', descricao: 'Café gelado com leite' },
    { arquivo: 'fav3.jpg', descricao: 'Croissant' },
    { arquivo: 'fav4.jpg', descricao: 'Rolinho de canela' },
    { arquivo: 'fav5.jpg', descricao: 'Torta de morango' },
  ];
}
