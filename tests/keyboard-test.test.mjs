import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { applyKeyDown, getTestedCount, isEditableTarget, suppressLayoutKeyEvent } from '../lib/keyboard-test.mjs';
import { KEYBOARD_LAYOUTS } from '../data/keyboard-layouts.mjs';

test('provides five layouts with distinct key codes and increasing coverage', () => {
  assert.deepEqual(KEYBOARD_LAYOUTS.map((layout) => layout.id), ['60', '65', '75', 'tkl', 'fullsize']);
  for (const layout of KEYBOARD_LAYOUTS) {
    const codes = layout.rows.flat().map((key) => key.code);
    assert.ok(codes.length > 50, `${layout.label} should include a useful keyboard map`);
    assert.equal(new Set(codes).size, codes.length, `${layout.label} key codes must be unique`);
    assert.ok(codes.includes('Space'));
    assert.ok(codes.includes('Enter'));
  }
  const counts = KEYBOARD_LAYOUTS.map((layout) => layout.rows.flat().length);
  assert.ok(counts[0] < counts[1] && counts[1] < counts[2] && counts[2] < counts[3] && counts[3] < counts[4]);
});

test('places the fullsize numeric keypad on its own physical rows', () => {
  const fullsize = KEYBOARD_LAYOUTS.find((layout) => layout.id === 'fullsize');
  const rows = fullsize.rows.map((row) => row.map((item) => item.code));

  assert.equal(fullsize.rows.flat().length, 104);
  assert.equal(KEYBOARD_LAYOUTS.find((layout) => layout.id === 'tkl').rows.flat().length, 87);
  assert.ok(rows[0].includes('F1'));
  assert.ok(!rows[0].includes('NumLock'));
  assert.ok(rows[1].includes('NumLock'));
  assert.ok(rows[1].includes('NumpadSubtract'));
  assert.ok(rows[2].includes('Numpad7'));
  assert.ok(rows[3].includes('Numpad4'));
  assert.ok(rows[4].includes('Numpad1'));
  assert.ok(rows[5].includes('Numpad0'));
  assert.equal(new Set(['NumLock', 'Numpad7', 'Numpad4', 'Numpad1', 'Numpad0'].map(code => fullsize.rows.flat().find(item => item.code === code).column)).size, 1);
});

test('all keycaps occupy distinct integer grid cells, including tall numpad keys', () => {
  for (const layout of KEYBOARD_LAYOUTS) {
    const cells = new Set();
    layout.rows.forEach((row, y) => {
      for (const key of row) {
        assert.ok(Number.isInteger(key.column) && Number.isInteger(key.span));
        assert.ok(key.column >= 1 && key.column + key.span - 1 <= layout.columns);
        for (let dy = 0; dy < key.height; dy++) {
          for (let x = key.column; x < key.column + key.span; x++) {
            const cell = [x, y + dy].join(',');
            assert.ok(!cells.has(cell), layout.label + ' overlap at ' + key.code);
            cells.add(cell);
          }
        }
      }
    });
    const space = layout.rows.flat().find(key => key.code === 'Space');
    assert.equal(space.span, 25);
  }
});

test('function-row layouts keep Escape above the grave key in the number row', () => {
  for (const id of ['75', 'tkl', 'fullsize']) {
    const layout = KEYBOARD_LAYOUTS.find((item) => item.id === id);
    const functionRowCodes = layout.rows[0].map((item) => item.code);
    const numberRowCodes = layout.rows[1].map((item) => item.code);

    assert.ok(functionRowCodes.includes('Escape'), `${layout.label} needs Escape on its function row`);
    assert.ok(numberRowCodes.includes('Backquote'), `${layout.label} needs the grave key before 1`);
  }
});

test('first physical keydown marks a key and count is limited to the active layout', () => {
  const before = new Set();
  const tested = applyKeyDown({ code: 'KeyA', repeat: false, isEditable: false }, before, ['KeyA', 'KeyB']);
  assert.deepEqual([...tested], ['KeyA']);
  assert.equal(getTestedCount(tested, ['KeyA', 'KeyB']), 1);
  assert.equal(getTestedCount(tested, ['KeyA']), 1);
  assert.equal(getTestedCount(tested, ['KeyB']), 0);
});

test('ignores repeated keydown so holding a key does not add another result', () => {
  const tested = new Set(['KeyA']);
  const next = applyKeyDown({ code: 'KeyA', repeat: true, isEditable: false }, tested, ['KeyA']);
  assert.equal(next, tested);
});

test('ignores keydown from editable controls', () => {
  const tested = new Set();
  const next = applyKeyDown({ code: 'KeyA', repeat: false, isEditable: true }, tested, ['KeyA']);
  assert.equal(next, tested);
});

test('does not mark a key code outside the current layout', () => {
  const tested = new Set();
  const next = applyKeyDown({ code: 'Numpad1', repeat: false, isEditable: false }, tested, ['KeyA']);
  assert.equal(next, tested);
});

test('suppresses browser handling for layout keys, including repeats', () => {
  let prevented = 0;
  let stopped = 0;
  const event = {
    code: 'KeyA',
    repeat: true,
    preventDefault: () => { prevented += 1; },
    stopPropagation: () => { stopped += 1; },
  };

  assert.equal(suppressLayoutKeyEvent(event, ['KeyA', 'Space']), true);
  assert.equal(prevented, 1);
  assert.equal(stopped, 1);
});

test('does not suppress keys outside the selected layout', () => {
  let prevented = false;
  const event = { code: 'F11', preventDefault: () => { prevented = true; }, stopPropagation: () => {} };

  assert.equal(suppressLayoutKeyEvent(event, ['KeyA', 'Space']), false);
  assert.equal(prevented, false);
});

test('recognizes form fields, focused buttons and contenteditable as editable', () => {
  const editable = (selector) => ({ closest: (value) => value.includes(selector) ? {} : null });
  assert.equal(isEditableTarget(editable('input')), true);
  assert.equal(isEditableTarget(editable('textarea')), true);
  assert.equal(isEditableTarget(editable('select')), true);
  assert.equal(isEditableTarget(editable('button')), true);
  assert.equal(isEditableTarget(editable('[contenteditable="true"]')), true);
  assert.equal(isEditableTarget({ closest: () => null }), false);
  assert.equal(isEditableTarget(null), false);
});
