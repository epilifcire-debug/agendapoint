export function toggleEclipse(
  botao: HTMLElement,
  opcoes?: { escuro?: boolean; onTema?: (escuro: boolean) => void; onProgresso?: (p: number, n: number) => void; duracao?: number },
): { definir(escuro: boolean, animar?: boolean): void; posicionar(p: number): void; destruir(): void };
