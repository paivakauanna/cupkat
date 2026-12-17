import { Idioma } from '../i18n/textos';

const LOCAIS: Record<Idioma, string> = { pt: 'pt-BR', en: 'en-IE', es: 'es-ES', nl: 'nl-NL' };

// Formata o preço do jeito de cada país: R$ 14,00 · €4.20 · 4,20 €
export function formatarPreco(valor: number, moeda: 'BRL' | 'EUR', idioma: Idioma): string {
  return new Intl.NumberFormat(LOCAIS[idioma], { style: 'currency', currency: moeda }).format(valor);
}

// Data do jeito de cada país: 17/12/2026 · 17 de dezembro de 2026, 15:02
export function formatarData(iso: string, idioma: Idioma, comHora = false): string {
  const opcoes: Intl.DateTimeFormatOptions = comHora
    ? { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { day: '2-digit', month: '2-digit', year: 'numeric' };
  return new Intl.DateTimeFormat(LOCAIS[idioma], opcoes).format(new Date(iso));
}
