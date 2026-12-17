import { horariosDisponiveis, taxaEntrega } from './pedido';

describe('pedido', () => {
  it('cobra a entrega na moeda certa', () => {
    expect(taxaEntrega('BRL')).toBe(6.9);
    expect(taxaEntrega('EUR')).toBe(2.5);
  });

  it('oferece "o quanto antes" e horários de 30 em 30 minutos até as 19h', () => {
    const horarios = horariosDisponiveis(new Date(2026, 11, 17, 14, 10));
    expect(horarios[0]).toBe('asap');
    expect(horarios[1]).toBe('15:00');
    expect(horarios[2]).toBe('15:30');
    expect(horarios.at(-1)).toBe('18:30');
  });

  it('depois que a loja fecha, só sobra "o quanto antes"', () => {
    expect(horariosDisponiveis(new Date(2026, 11, 17, 22, 0))).toEqual(['asap']);
  });
});
