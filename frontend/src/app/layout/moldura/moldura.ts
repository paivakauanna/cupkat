import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Topo } from '../topo/topo';
import { Rodape } from '../rodape/rodape';

// A "moldura" das páginas da loja: topo + página + rodapé
@Component({
  selector: 'app-moldura',
  imports: [RouterOutlet, Topo, Rodape],
  templateUrl: './moldura.html',
  styleUrl: './moldura.scss'
})
export class Moldura {}
