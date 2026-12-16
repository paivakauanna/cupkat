import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

// Página de entrada: o gatinho se desenha e o botão leva para a Home
@Component({
  selector: 'app-intro',
  imports: [RouterLink],
  templateUrl: './intro.html',
  styleUrl: './intro.scss'
})
export class Intro {}
