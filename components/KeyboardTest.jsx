'use client';
import { useEffect, useState } from 'react';

const KEY_ROWS = [
  [['Escape', 'Esc'], ['Digit1', '1'], ['Digit2', '2'], ['Digit3', '3'], ['Digit4', '4'], ['Digit5', '5'], ['Digit6', '6'], ['Digit7', '7'], ['Digit8', '8'], ['Digit9', '9'], ['Digit0', '0'], ['Backspace', '⌫']],
  [['Tab', 'Tab'], ['KeyQ', 'Q'], ['KeyW', 'W'], ['KeyE', 'E'], ['KeyR', 'R'], ['KeyT', 'T'], ['KeyY', 'Y'], ['KeyU', 'U'], ['KeyI', 'I'], ['KeyO', 'O'], ['KeyP', 'P'], ['Enter', 'Enter']],
  [['CapsLock', 'Caps'], ['KeyA', 'A'], ['KeyS', 'S'], ['KeyD', 'D'], ['KeyF', 'F'], ['KeyG', 'G'], ['KeyH', 'H'], ['KeyJ', 'J'], ['KeyK', 'K'], ['KeyL', 'L'], ['ShiftRight', 'Shift']],
  [['ShiftLeft', 'Shift'], ['KeyZ', 'Z'], ['KeyX', 'X'], ['KeyC', 'C'], ['KeyV', 'V'], ['KeyB', 'B'], ['KeyN', 'N'], ['KeyM', 'M'], ['ArrowLeft', '←'], ['ArrowDown', '↓'], ['ArrowRight', '→']],
];

export default function KeyboardTest() {
  const [active, setActive] = useState(false);
  const [pressed, setPressed] = useState({});
  const [tested, setTested] = useState({});

  useEffect(() => {
    if (!active) return;
    const down = (event) => {
      if (event.repeat || event.target?.closest?.('input, textarea, select, button, [contenteditable="true"]')) return;
      setPressed((current) => ({ ...current, [event.code]: true }));
      setTested((current) => ({ ...current, [event.code]: (current[event.code] || 0) + 1 }));
    };
    const up = (event) => setPressed((current) => ({ ...current, [event.code]: false }));
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, [active]);

  const markKey = (code) => setTested((current) => ({ ...current, [code]: (current[code] || 0) + 1 }));
  const testedCount = Object.keys(tested).length;
  const totalKeys = KEY_ROWS.flat().length;

  return <section className="section-wrap test-section" id="cong-cu">
    <div className="test-copy"><span className="eyebrow">QUICK KEY CHECK</span><h2>Mọi phím đều phản hồi?</h2><p>Kiểm tra nhanh các phím ngay trong trình duyệt. Phím đã nhận sẽ sáng trên bàn phím ảo.</p>
      <div className="test-progress"><div><strong>{testedCount}</strong><span> / {totalKeys} phím đã thử</span></div><div className="progress-track"><span style={{ width: `${Math.round((testedCount / totalKeys) * 100)}%` }} /></div></div>
      <div className="test-actions"><button className="button button-light" type="button" onClick={() => { setActive((value) => !value); setPressed({}); }}>{active ? 'Tạm dừng kiểm tra' : 'Bắt đầu kiểm tra'} <span>{active ? 'Ⅱ' : '↗'}</span></button><button className="text-button" type="button" onClick={() => { setPressed({}); setTested({}); }}>Xóa kết quả</button></div>
      <p className="test-hint" aria-live="polite">{active ? 'Đang kiểm tra — gõ phím thật hoặc chạm phím trên màn hình.' : 'Bấm “Bắt đầu kiểm tra” để ghi nhận phím.'}</p>
    </div>
    <div className={`test-board ${active ? 'is-active' : ''}`} aria-label="Bàn phím kiểm tra">
      {KEY_ROWS.map((row, rowIndex) => <div className="test-key-row" key={rowIndex}>{row.map(([code, label]) => <button type="button" key={code} className={`test-key ${tested[code] ? 'was-tested' : ''} ${pressed[code] ? 'is-pressed' : ''} ${label.length > 3 ? 'wide-key' : ''}`} onClick={() => markKey(code)} aria-label={`Thử phím ${label}`} aria-pressed={!!pressed[code]}>{label}{tested[code] > 1 && <small>{tested[code]}</small>}</button>)}</div>)}
      <button className={`test-key space-key ${tested.Space ? 'was-tested' : ''} ${pressed.Space ? 'is-pressed' : ''}`} type="button" onClick={() => markKey('Space')} aria-label="Thử phím Space">Space</button>
    </div>
  </section>;
}
