const key = (code, label, width = 1, gapBefore = 0, height = 1) => ({
  code,
  label,
  width,
  gapBefore: gapBefore,
  height,
});

const letters = (text) => [...text].map((letter) => key(`Key${letter}`, letter));
const digits = [...'1234567890'].map((number) => key(`Digit${number}`, number));
const numberRow = [key('Escape', 'Esc'), ...digits, key('Minus', '-'), key('Equal', '='), key('Backspace', 'Backspace', 2)];
const numberLine = [key('Backquote', '~'), ...digits, key('Minus', '-'), key('Equal', '='), key('Backspace', 'Backspace', 2)];
const alphaRow = [key('Tab', 'Tab', 1.5), ...letters('QWERTYUIOP'), key('BracketLeft', '['), key('BracketRight', ']'), key('Backslash', '\\', 1.5)];
const homeRow = [key('CapsLock', 'Caps', 1.75), ...letters('ASDFGHJKL'), key('Semicolon', ';'), key('Quote', "'"), key('Enter', 'Enter', 2.25)];
const shiftRow = [key('ShiftLeft', 'Shift', 2.25), ...letters('ZXCVBNM'), key('Comma', ','), key('Period', '.'), key('Slash', '/'), key('ShiftRight', 'Shift', 2.75)];
const bottomRow = [key('ControlLeft', 'Ctrl', 1.25), key('MetaLeft', 'Win', 1.25), key('AltLeft', 'Alt', 1.25), key('Space', 'Space', 6.25), key('AltRight', 'Alt', 1.25), key('MetaRight', 'Win', 1.25), key('ContextMenu', 'Menu', 1.25), key('ControlRight', 'Ctrl', 1.25)];
const arrows = [key('ArrowLeft', '←'), key('ArrowDown', '↓'), key('ArrowRight', '→')];
const functionKeys = [
  key('Escape', 'Esc'),
  ...Array.from({ length: 12 }, (_, index) => key(`F${index + 1}`, `F${index + 1}`, 1, index === 0 ? 1 : [4, 8].includes(index) ? 0.5 : 0)),
];
const numberPad = [
  [key('NumLock', 'Num'), key('NumpadDivide', '/'), key('NumpadMultiply', '*'), key('NumpadSubtract', '-')],
  [key('Numpad7', '7'), key('Numpad8', '8'), key('Numpad9', '9'), key('NumpadAdd', '+', 1, 0, 2)],
  [key('Numpad4', '4'), key('Numpad5', '5'), key('Numpad6', '6')],
  [key('Numpad1', '1'), key('Numpad2', '2'), key('Numpad3', '3'), key('NumpadEnter', 'Enter', 1, 0, 2)],
  [key('Numpad0', '0', 2), key('NumpadDecimal', '.')],
];

// Each grid track measures one quarter of a standard key.
function layout(id, label, description, sourceRows) {
  let columns = 0;
  const rows = sourceRows.map(row => {
    let end = 0;
    return row.map(item => {
      const start = end + item.gapBefore * 4;
      const span = item.width * 4;
      end = start + span;
      columns = Math.max(columns, end);
      return { ...item, column: start + 1, span };
    });
  });
  return { id, label, description, columns, rows };
}

const afterGap = (keys, gapBefore) => [{ ...keys[0], gapBefore }, ...keys.slice(1)];
const compactShift = [...shiftRow.slice(0, -1), key('ShiftRight', 'Shift', 1.75), key('ArrowUp', '↑')];
const compactBottom = [...bottomRow.slice(0, 4), key('AltRight', 'Alt'), key('ContextMenu', 'Menu'), key('ControlRight', 'Ctrl'), ...arrows];
function compactRows(firstRow) {
  return [
    [...firstRow, key('Delete', 'Del')],
    [...alphaRow, key('PageUp', 'PgUp')],
    [...homeRow, key('PageDown', 'PgDn')],
    compactShift,
    compactBottom,
  ];
}

const tklRows = [
  [...functionKeys, key('PrintScreen', 'PrtSc', 1, 0.5), key('ScrollLock', 'ScrLk'), key('Pause', 'Pause')],
  [...numberLine, key('Insert', 'Ins', 1, 0.5), key('Home', 'Home'), key('PageUp', 'PgUp')],
  [...alphaRow, key('Delete', 'Del', 1, 0.5), key('End', 'End'), key('PageDown', 'PgDn')],
  homeRow,
  [...shiftRow, key('ArrowUp', '↑', 1, 1.5)],
  [...bottomRow, ...afterGap(arrows, 0.5)],
];

// NumLock, 7, 4, 1 and 0 all start at 19u, even on rows without navigation keys.
const padGaps = [0.5, 0.5, 4, 1.5, 0.5];
const fullRows = tklRows.map((row, index) => index === 0 ? row :
  [...row, ...afterGap(numberPad[index - 1], padGaps[index - 1])]);

export const KEYBOARD_LAYOUTS = [
  layout('60', '60%', 'Bố cục gọn 61 phím', [numberRow, alphaRow, homeRow, shiftRow, bottomRow]),
  layout('65', '65%', 'Có cụm mũi tên', compactRows(numberRow)),
  layout('75', '75%', 'Có hàng phím chức năng', [[...functionKeys, key('PrintScreen', 'PrtSc')], ...compactRows(numberLine)]),
  layout('tkl', 'TKL', 'Cụm điều hướng riêng', tklRows),
  layout('fullsize', 'Fullsize', 'Đầy đủ cụm phím số', fullRows),
];
