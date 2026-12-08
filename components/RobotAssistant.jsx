'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { AudioLines, Bot, ChevronRight, Headphones, Keyboard, Search, Square, X } from 'lucide-react';

const sampleFolder = encodeURIComponent('Nut75 · Hmx Cream · Cherry · Ceramic--bfdd2a25b407');
const sampleKeys = ['KeyA', 'KeyS', 'KeyD', 'Space', 'Enter'];

function Robot({ happy }) {
  return <span className={'robot-figure' + (happy ? ' is-happy' : '')} aria-hidden="true">
    <i className="robot-aerial" /><i className="robot-feet" />
    <i className="robot-arm left" /><i className="robot-arm right" />
    <i className="robot-torso"><b>K</b></i>
    <i className="robot-head"><i className="robot-visor"><b /><b /></i></i>
  </span>;
}

export default function RobotAssistant() {
  const path = usePathname();
  // Remount the controls on navigation to dismiss the panel and stop its preview.
  return <AssistantControls key={path} path={path} />;
}

function AssistantControls({ path }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [greetings, setGreetings] = useState(0);
  const [position, setPosition] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');
  const root = useRef(null);
  const trigger = useRef(null);
  const input = useRef(null);
  const audio = useRef(null);
  const panel = useRef(null);
  const drag = useRef({ active: false, moved: false, offsetX: 0, offsetY: 0, startX: 0, startY: 0 });

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('kcapz-robot-position') || 'null');
      if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) setPosition(saved);
    } catch {}
  }, []);

  function clampPosition(x, y) {
    const rect = root.current?.getBoundingClientRect();
    const width = rect?.width || 80;
    const height = rect?.height || 84;
    return {
      x: Math.max(8, Math.min(x, window.innerWidth - width - 8)),
      y: Math.max(8, Math.min(y, window.innerHeight - height - 8)),
    };
  }

  function beginDrag(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const rect = root.current.getBoundingClientRect();
    drag.current = {
      active: true,
      moved: false,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      startX: event.clientX,
      startY: event.clientY,
    };
    setDragging(true);
    if (open) close();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  }

  function moveRobot(event) {
    const state = drag.current;
    if (!state.active) return;
    const distance = Math.hypot(event.clientX - state.startX, event.clientY - state.startY);
    if (distance > 4) state.moved = true;
    if (!state.moved) return;
    const next = clampPosition(event.clientX - state.offsetX, event.clientY - state.offsetY);
    state.position = next;
    setPosition(next);
    try { localStorage.setItem('kcapz-robot-position', JSON.stringify(next)); } catch {}
    event.preventDefault();
  }

  function finishDrag(event) {
    if (!drag.current.active) return;
    const state = drag.current;
    drag.current.active = false;
    setDragging(false);
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    if (state.moved && state.position) {
      try { localStorage.setItem('kcapz-robot-position', JSON.stringify(state.position)); } catch {}
    }
  }

  useLayoutEffect(() => {
    if (!open) return;
    const viewport = window.visualViewport;
    function positionPanel() {
      const rect = trigger.current.getBoundingClientRect();
      const left = (viewport?.offsetLeft ?? 0) + 12;
      const top = (viewport?.offsetTop ?? 0) + 12;
      const right = left + (viewport?.width ?? document.documentElement.clientWidth) - 24;
      const bottom = top + (viewport?.height ?? window.innerHeight) - 24;
      const width = Math.min(304, right - left);
      const above = rect.top - top - 8;
      const below = bottom - rect.bottom - 8;
      const opensUp = above > below;
      Object.assign(panel.current.style, {
        width: width + 'px',
        left: Math.max(left, Math.min(rect.right - width, right - width)) - rect.left + 'px',
        top: opensUp ? 'auto' : 'calc(100% + 8px)',
        bottom: opensUp ? 'calc(100% + 8px)' : 'auto',
        maxHeight: Math.max(0, opensUp ? above : below) + 'px',
      });
    }
    positionPanel();
    window.addEventListener('resize', positionPanel);
    viewport?.addEventListener('resize', positionPanel);
    viewport?.addEventListener('scroll', positionPanel);
    return () => {
      window.removeEventListener('resize', positionPanel);
      viewport?.removeEventListener('resize', positionPanel);
      viewport?.removeEventListener('scroll', positionPanel);
    };
  }, [open]);

  useEffect(() => () => {
    audio.current?.pause();
    audio.current = null;
  }, []);

  function stop() {
    audio.current?.pause();
    audio.current = null;
    setPlaying(false);
  }

  function close() {
    stop();
    setOpen(false);
    setSearching(false);
    setError('');
  }

  useEffect(() => {
    if (!open) return;
    function outside(event) {
      if (!root.current?.contains(event.target)) close();
    }
    function escape(event) {
      if (event.key === 'Escape') {
        close();
        trigger.current?.focus();
      }
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  useEffect(() => {
    if (searching) input.current?.focus();
  }, [searching]);

  function preview() {
    if (playing) return stop();
    setError('');
    setPlaying(true);
    const player = new Audio();
    audio.current = player;
    player.volume = 0.65;
    let index = 0;
    const failed = () => {
      if (audio.current !== player) return;
      stop();
      setError('Chưa phát được âm gõ. Bạn có thể thử lại.');
    };
    function next() {
      if (audio.current !== player) return;
      if (index === sampleKeys.length) return stop();
      player.src = '/sound/' + sampleFolder + '/' + sampleKeys[index++] + '.wav';
      player.play().catch(failed);
    }
    player.onended = next;
    player.onerror = failed;
    next();
  }

  function search(event) {
    event.preventDefault();
    close();
    const term = query.trim();
    if (path === '/') {
      window.dispatchEvent(new CustomEvent('keyforge:search', { detail: term }));
      document.getElementById('san-pham')?.scrollIntoView();
    } else router.push('/?q=' + encodeURIComponent(term) + '#san-pham');
  }

  function startTest() {
    close();
    if (path === '/keyboard-test') window.dispatchEvent(new Event('kcapz:start-key-test'));
    else router.push('/keyboard-test#bat-dau-test');
  }

  return <aside className="robot-helper" data-open={open} data-compact={compact} data-positioned={Boolean(position)} data-dragging={dragging} ref={root} aria-label="Trợ lý Kcapz"
    style={position ? { left: `${position.x}px`, top: `${position.y}px`, right: 'auto', bottom: 'auto' } : undefined}>
    <button type="button" className={'robot-launch' + (compact ? ' compact' : '')} ref={trigger}
      onPointerDown={beginDrag} onPointerMove={moveRobot} onPointerUp={finishDrag} onPointerCancel={finishDrag}
      aria-label={open ? 'Đóng trợ lý Kcapz' : 'Mở trợ lý Kcapz'} aria-expanded={open}
      aria-controls={open ? 'robot-actions' : undefined}
      onClick={() => {
        if (drag.current.moved) {
          drag.current.moved = false;
          return;
        }
        setGreetings(count => count + 1);
        if (open) close();
        else { setCompact(false); setOpen(true); }
      }}>
      {compact ? <Bot size={21} /> : <Robot key={greetings} happy={greetings > 0} />}
    </button>
    {open && <section ref={panel} id="robot-actions" className="robot-panel">
      <header><h2>Kcapz giúp gì cho bạn?</h2><button type="button" aria-label="Đóng" onClick={() => { close(); trigger.current?.focus(); }}><X size={18}/></button></header>
      <button type="button" className="robot-task" aria-expanded={searching} onClick={() => setSearching(!searching)}><Search/>Tìm bàn phím<ChevronRight/></button>
      {searching && <form onSubmit={search}><input ref={input} aria-label="Tên bàn phím hoặc layout" placeholder="Tên phím, layout, SKU…" value={query} onChange={e => setQuery(e.target.value)}/><button type="submit">Tìm</button></form>}
      <button type="button" className="robot-task" onClick={preview}>{playing ? <Square/> : <AudioLines/>}{playing ? 'Dừng nghe thử Nut75' : 'Nghe thử âm gõ Nut75'}<ChevronRight/></button>
      {error && <p role="status">{error}</p>}
      <button type="button" className="robot-task" onClick={startTest}><Keyboard/>Bắt đầu kiểm tra phím<ChevronRight/></button>
      <Link href="/sound-test" onClick={close} className="robot-task"><Headphones/>Khám phá Sound Lab<ChevronRight/></Link>
      <button className="robot-minimize" type="button" onClick={() => { close(); setCompact(true); trigger.current?.focus(); }}>Thu nhỏ robot</button>
    </section>}
  </aside>;
}
