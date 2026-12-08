'use client';

import { useEffect, useMemo, useState } from 'react';
import { Check, Info, Keyboard, Pause, Play, RotateCcw } from 'lucide-react';
import { KEYBOARD_LAYOUTS } from '../data/keyboard-layouts.mjs';
import { applyKeyDown, getTestedCount, isEditableTarget, suppressLayoutKeyEvent } from '../lib/keyboard-test.mjs';
import KeyboardLayout from './KeyboardLayout';

export default function KeyboardTestPage() {
  const [layoutId, setLayoutId] = useState('75');
  const [active, setActive] = useState(false);
  const [tested, setTested] = useState(() => new Set());
  const [pressed, setPressed] = useState(() => new Set());
  const layout = KEYBOARD_LAYOUTS.find((item) => item.id === layoutId) || KEYBOARD_LAYOUTS[2];
  const layoutCodes = useMemo(() => layout.rows.flat().map((item) => item.code), [layout]);
  const testedCount = getTestedCount(tested, layoutCodes);
  const progress = Math.round((testedCount / layoutCodes.length) * 100);

  useEffect(() => {
    const start = () => {
      setActive(true);
      document.querySelector('.keyboard-test-panel')?.scrollIntoView({ block: 'start' });
    };
    if (window.location.hash === '#bat-dau-test') {
      start();
      history.replaceState(history.state, '', location.pathname + location.search);
    }
    window.addEventListener('kcapz:start-key-test', start);
    return () => window.removeEventListener('kcapz:start-key-test', start);
  }, []);

  useEffect(() => {
    if (!active) return undefined;
    const onKeyDown = (event) => {
      if (event.target.closest?.('.robot-helper')) return;
      if (!suppressLayoutKeyEvent(event, layoutCodes) || isEditableTarget(event.target)) return;
      setPressed((current) => current.has(event.code) ? current : new Set(current).add(event.code));
      setTested((current) => applyKeyDown({ code: event.code, repeat: event.repeat, isEditable: false }, current, layoutCodes));
    };
    const onKeyUp = (event) => {
      if (!event.target.closest?.('.robot-helper')) suppressLayoutKeyEvent(event, layoutCodes);
      setPressed((current) => {
        if (!current.has(event.code)) return current;
        const next = new Set(current);
        next.delete(event.code);
        return next;
      });
    };
    const onBlur = () => setPressed(new Set());
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('keyup', onKeyUp, true);
    window.addEventListener('blur', onBlur);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('keyup', onKeyUp, true);
      window.removeEventListener('blur', onBlur);
    };
  }, [active, layoutCodes]);

  const chooseLayout = (id) => {
    setLayoutId(id);
    setActive(false);
    setTested(new Set());
    setPressed(new Set());
  };
  const reset = () => { setTested(new Set()); setPressed(new Set()); };

  return (
    <main className="keyboard-test-page section-wrap">
      <header className="keyboard-test-heading">
        <h1>Kiểm tra từng phím</h1>
        <p>Chọn bố cục giống bàn phím của bạn rồi nhấn “Bắt đầu test”.</p>
      </header>

      <section className="keyboard-test-panel" aria-label="Công cụ kiểm tra bàn phím">
        <div className="keyboard-test-toolbar">
          <div className="keyboard-layout-picker" role="group" aria-label="Chọn layout bàn phím">
            {KEYBOARD_LAYOUTS.map((item) => (
              <button className={item.id === layoutId ? 'is-selected' : ''} type="button" key={item.id} aria-pressed={item.id === layoutId} onClick={(event) => { chooseLayout(item.id); event.currentTarget.blur(); }}>
                {item.label}
              </button>
            ))}
          </div>
          <div className="keyboard-test-actions">
            <button className="button button-dark" type="button" onClick={(event) => { setPressed(new Set()); setActive((value) => !value); event.currentTarget.blur(); }}>
              {active ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
              {active ? 'Tạm dừng' : 'Bắt đầu test'}
            </button>
            <button className="keyboard-reset-button" type="button" onClick={(event) => { reset(); event.currentTarget.blur(); }}>
              <RotateCcw size={16} aria-hidden="true" /> Làm lại
            </button>
          </div>
        </div>

        <div className="keyboard-test-status">
          <div className="keyboard-test-count"><strong>{testedCount}</strong><span> / {layoutCodes.length} phím đã nhận</span></div>
          <span className={`keyboard-status-pill${active ? ' is-active' : ''}`}><i />{active ? 'Đang lắng nghe phím' : 'Đang tạm dừng'}</span>
          <span className="keyboard-layout-description">{progress}%</span>
        </div>
        <div className="keyboard-progress" role="progressbar" aria-label="Tiến độ kiểm tra" aria-valuemin={0} aria-valuemax={layoutCodes.length} aria-valuenow={testedCount}>
          <span style={{ width: `${progress}%` }} />
        </div>

        <div className="keyboard-board-caption"><h2>Bàn phím {layout.label}</h2><span>{layout.description}</span></div>
        <KeyboardLayout layout={layout} tested={tested} pressed={pressed} onTestKey={(code) => setTested((current) => new Set(current).add(code))} />

        <div className="keyboard-test-legend">
          <span><i className="legend-key is-waiting" /> Chưa thử</span>
          <span><i className="legend-key is-held" /> Đang nhấn ({pressed.size})</span>
          <span><i className="legend-key is-done"><Check size={11} /></i> Đã nhận phím</span>
          <p><Keyboard size={15} aria-hidden="true" /> Bạn cũng có thể nhấn vào từng phím trên hình.</p>
        </div>
      </section>

      <aside className="keyboard-test-note">
        <Info size={18} aria-hidden="true" />
        <div>
          <p>Công cụ chỉ hiển thị những phím trình duyệt nhận được. Một phím không sáng có thể do trình duyệt hoặc hệ điều hành chặn sự kiện, nên kết quả này không tự kết luận phím đã hỏng.</p>
          <p><strong>PrtSc:</strong> Windows có thể xử lý phím này để chụp màn hình trước khi trang web chặn được. Hãy bấm phím PrtSc trên mô hình để đánh dấu mà không gọi chức năng hệ thống.</p>
        </div>
      </aside>
    </main>
  );
}
