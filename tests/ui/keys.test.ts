// @vitest-environment happy-dom
import { createInput, type Action } from '../../src/core/input';
import { defaultSave } from '../../src/core/save';
import { createRun } from '../../src/sim/run';
import { keyLabel, resetKeySource, setKeySource } from '../../src/ui/keys';
import { showLevelUp } from '../../src/ui/levelup';
import { showBlindEvolve, showEvolve } from '../../src/ui/evolve';
import { showChoice, activeModal } from '../../src/ui/modal';
import { discoverAll } from '../helpers';

const fakeTarget = { addEventListener() {} };
afterEach(() => { resetKeySource(); activeModal()?.close(); });

test('sem fonte: rótulos curtos das teclas padrão', () => {
  expect(keyLabel('confirm')).toBe('Enter');
  expect(keyLabel('pause')).toBe('Esc');
  expect(keyLabel('evolve')).toBe('E');
  expect(keyLabel('reroll')).toBe('F');
});

test('segue o remapeamento do Input; controle não vira rótulo', () => {
  const input = createInput(fakeTarget, () => [], {});
  setKeySource(input.codesFor);
  input.rebind('reroll', 'KeyR'); input.rebind('pause', 'KeyP'); input.rebind('confirm', 'pad:b7');
  expect(keyLabel('reroll')).toBe('R');
  expect(keyLabel('pause')).toBe('P');
  expect(keyLabel('confirm')).toBe('Enter'); // remap do controle mantém o teclado padrão
});

const remapped = (m: Partial<Record<Action, string>>) => setKeySource(a => (m[a] ? [m[a]!] : ['Digit0']));

test('level up: Atualizar/Pular/Banir mostram as teclas remapeadas', () => {
  remapped({ reroll: 'KeyR', skip: 'KeyQ', ban: 'KeyB' });
  const r = createRun({ partnerId: 'agumon', seed: 1, save: defaultSave(), storage: null });
  r.offers = [{ kind: 'stat', stat: 'atk', amount: 3 }];
  const root = document.createElement('div'); showLevelUp(root, r);
  const keys = [...root.querySelectorAll('.tc-tool .b2-key')].map(k => k.textContent);
  expect(keys).toEqual(['R', 'Q', 'B']);
});

test('tela de evolução e escolha às cegas mostram confirmar/pausar remapeados', () => {
  remapped({ confirm: 'KeyK', pause: 'KeyP' });
  const r = createRun({ partnerId: 'agumon', seed: 1, save: discoverAll(defaultSave()), storage: null });
  r.prog.level = 9; r.prog.bonus.atk = 20;
  const root = document.createElement('div'); showEvolve(root, r, () => {});
  const keys = [...root.querySelectorAll('.evo-foot .b2-key')].map(k => k.textContent);
  expect(keys).toEqual(['P', 'K']);
  r.blindChoice = ['greymon', 'greymon'];
  const blind = document.createElement('div'); showBlindEvolve(blind, r, () => {});
  expect(blind.querySelector('.evo-foot .b2-key')!.textContent).toBe('K');
});

test('modal de escolha: botão extra mostra a tecla de pausar remapeada', () => {
  remapped({ pause: 'KeyP' });
  const root = document.createElement('div');
  showChoice(root, { title: 't', options: [{ title: 'a', onPick() {} }], extra: { title: 'Voltar', onPick() {} } });
  expect(root.querySelector('.cm-extra .b2-key')!.textContent).toBe('P');
});
