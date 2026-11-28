/**
 * Rótulo da tecla de uma ação nos botões (as "b2-key"). Lê o Input ao vivo, então segue o remapeamento do menu de
 * Controles. Mostra só o teclado: um remap do controle mantém o rótulo de teclado padrão.
 */
import { DEFAULT_BINDINGS, type Action } from '../core/input';

type CodesFor = (a: Action) => readonly string[];
const defaults: CodesFor = a => DEFAULT_BINDINGS[a];
let codesFor: CodesFor = defaults;

/** o main.ts liga ao `input.codesFor` logo depois de criar o Input */
export function setKeySource(fn: CodesFor): void { codesFor = fn; }
/** volta às teclas padrão (testes) */
export function resetKeySource(): void { codesFor = defaults; }

const SHORT: Record<string, string> = { Escape: 'Esc', Space: 'Espaço', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' };
export const shortCode = (c: string): string => SHORT[c] ?? c.replace(/^Key/, '').replace(/^Digit/, '').replace(/^Numpad/, 'Num ');

export function keyLabel(a: Action): string {
  const c = codesFor(a).find(code => !code.startsWith('pad:'));
  return c ? shortCode(c) : '—';
}
