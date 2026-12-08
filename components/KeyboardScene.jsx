'use client';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/* Layout 65%: nhãn|độ rộng (đơn vị u) */
const ROWS = [
  'Esc 1 2 3 4 5 6 7 8 9 0 - = ⌫|2 Del',
  'Tab|1.5 Q W E R T Y U I O P [ ] \\|1.5 PgUp',
  "Caps|1.75 A S D F G H J K L ; ' Enter|2.25 PgDn",
  'Shift|2.25 Z X C V B N M , . / Shift|1.75 ↑ End',
  'Ctrl|1.25 Win|1.25 Alt|1.25 Space|6.25 Alt Fn Ctrl ← ↓ →',
];
/* Đổi màu bộ keycap ở đây */
const COL = { alpha: 0xf1eff8, mod: 0x40325f, acc: 0x7c3aed };
const LEG = { alpha: '#302544', mod: '#f0eaff', acc: '#ffffff' };
const ID = { '⌫': 'backspace', Del: 'delete', Tab: 'tab', Caps: 'capslock', Enter: 'enter', Shift: 'shift', Ctrl: 'control', Win: 'meta', Alt: 'alt', Space: 'space', '↑': 'arrowup', '↓': 'arrowdown', '←': 'arrowleft', '→': 'arrowright', PgUp: 'pageup', PgDn: 'pagedown', End: 'end', Esc: 'escape', Fn: 'fn' };
const PUNCT = { Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/' };
const codeId = (c) => (PUNCT[c] || (/^Arrow/.test(c) ? c : c.replace(/^(Key|Digit)/, '').replace(/(Left|Right)$/, ''))).toLowerCase();
const keyCode = (label, row, offset) => {
  if (/^[A-Z]$/.test(label)) return `Key${label}`;
  if (/^\d$/.test(label)) return `Digit${label}`;
  return ({ '⌫': 'Backspace', Del: 'Delete', Tab: 'Tab', Caps: 'CapsLock', Enter: 'Enter', Shift: row === 3 ? 'ShiftLeft' : 'ShiftRight', Ctrl: offset < 8 ? 'ControlLeft' : 'ControlRight', Win: offset < 8 ? 'MetaLeft' : 'MetaRight', Alt: offset < 8 ? 'AltLeft' : 'AltRight', Space: 'Space', '↑': 'ArrowUp', '↓': 'ArrowDown', '←': 'ArrowLeft', '→': 'ArrowRight', PgUp: 'PageUp', PgDn: 'PageDown', End: 'End', Esc: 'Escape', Fn: 'ContextMenu', '-': 'Minus', '=': 'Equal', '[': 'BracketLeft', ']': 'BracketRight', '\\': 'Backslash', ';': 'Semicolon', "'": 'Quote', ',': 'Comma', '.': 'Period', '/': 'Slash' }[label] || '');
};

function mount(canvas, soundEnabled, audioControl, profile, autoDemo, visualizer) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { return () => {}; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const PI = Math.PI;
  const ff = getComputedStyle(document.body).fontFamily;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const root = new THREE.Group(), kb = new THREE.Group();
  scene.add(root); root.add(kb);
  kb.rotation.x = 0.12; // mặt sau nâng cao như bàn phím thật

  scene.add(new THREE.HemisphereLight(0xffffff, 0x4a5575, 0.95 * PI));
  const sun = new THREE.DirectionalLight(0xffffff, 0.85 * PI); sun.position.set(-6, 12, 8); scene.add(sun);
  const rim = new THREE.DirectionalLight(0x7a6cff, 1.2 * PI); rim.position.set(10, 3, -6); scene.add(rim);

  const mat = {};
  for (const k in COL) mat[k] = new THREE.MeshStandardMaterial({ color: COL[k], roughness: 0.55, metalness: 0.05, flatShading: true });

  const body = new THREE.Mesh(new THREE.BoxGeometry(16.8, 1, 5.6), new THREE.MeshStandardMaterial({ color: 0x211a32, roughness: 0.4, metalness: 0.3 }));
  const plate = new THREE.Mesh(new THREE.BoxGeometry(16.1, 0.06, 4.9), new THREE.MeshStandardMaterial({ color: 0x35264f, roughness: 0.5, metalness: 0.4 }));
  plate.position.y = 0.5; kb.add(body, plate);
  const ledM = new THREE.MeshBasicMaterial({ color: 0x7a6cff });
  const led = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.07, 0.04), ledM); led.position.set(0, -0.28, 2.81); kb.add(led);

  // keycap hình chóp cụt: Cylinder 4 cạnh xoay 45°, kéo giãn theo độ rộng phím
  const gc = {};
  const capGeo = (w) => gc[w] || (gc[w] = (() => {
    const g = new THREE.CylinderGeometry(0.48, 0.665, 0.5, 4, 1); g.rotateY(PI / 4);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); if (Math.abs(x) > 1e-3) p.setX(i, x + Math.sign(x) * (w - 1) / 2); }
    return g;
  })());

  const tc = {};
  const legend = (l, w, col) => {
    const k = l + w + col; if (tc[k]) return tc[k];
    const W = Math.round(110 * (w - 0.32)), H = 75, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'); x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `700 ${l.length > 2 ? 22 : 32}px ${ff}`; x.fillText(l, W / 2, H / 2 + 2);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
    return (tc[k] = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  };

  const keys = [], Y0 = 0.78;
  ROWS.forEach((r, ri) => {
    let cur = 0;
    r.split(' ').forEach((tok) => {
      const i = tok.lastIndexOf('|'), l = i > 0 ? tok.slice(0, i) : tok, w = i > 0 ? +tok.slice(i + 1) : 1;
      const cls = /^(Esc|Enter)$/.test(l) ? 'acc' : /^[\w\-=\[\]\\;',./]$/.test(l) ? 'alpha' : 'mod';
      const g = new THREE.Group(); g.position.set(cur + w / 2 - 8, Y0, ri - 2);
      const capMaterial = mat[cls].clone();
      const cap = new THREE.Mesh(capGeo(w), capMaterial);
      g.add(cap);
      if (l !== 'Space') {
        const p = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.32, 0.68), legend(l, w, LEG[cls]));
        p.rotation.x = -PI / 2; p.position.y = 0.254; g.add(p);
      }
      kb.add(g); keys.push({ g, capMaterial, code: keyCode(l, ri, cur), id: (ID[l] || l).toLowerCase(), p: 0, t: 0, soundPending: false, releaseTimer: null });
      cur += w;
    });
  });

  // ánh sáng nền dưới gầm
  const rc = document.createElement('canvas'); rc.width = rc.height = 128;
  const rx = rc.getContext('2d'), gr = rx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); rx.fillStyle = gr; rx.fillRect(0, 0, 128, 128);
  const gm = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(rc), transparent: true, depthWrite: false, color: 0x7a6cff });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(26, 13), gm); glow.rotation.x = -PI / 2; glow.position.y = -1.8; scene.add(glow);

  const mq = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : mq.matches; };
  const theme = () => { const d = isDark(); gm.blending = d ? THREE.AdditiveBlending : THREE.NormalBlending; gm.opacity = d ? 0.6 : 0.4; gm.needsUpdate = true; };
  theme(); mq.addEventListener('change', theme);
  const mo = new MutationObserver(theme); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // desktop: bàn phím lệch phải; mobile: ở giữa
  const size = () => {
    const b = canvas.parentElement.getBoundingClientRect(), w = b.width, h = b.height, a = w / h, wide = a > 1.15;
    renderer.setSize(w, h, false); cam.aspect = a; cam.updateProjectionMatrix();
    const frame = visualizer ? 31 : !wide ? 21 : w >= 1800 ? 36 : w >= 1150 ? 40 : 44;
    const d = (frame / 2) / (Math.tan(cam.fov * PI / 360) * a);
    cam.position.set(0, d * 0.6, d * 0.8); cam.lookAt(0, 0, 0);
    root.position.x = visualizer || !wide ? 0 : w >= 1800 ? 5.2 : w >= 1150 ? 7.4 : 8.4;
    glow.position.x = root.position.x;
  };
  size(); const ro = new ResizeObserver(size); ro.observe(canvas.parentElement);

  let mx = 0, my = 0, sx = 0, sy = 0, last = -1e9;
  const onMove = (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
  let audio = null, audioResume = null, soundBuffer = null, soundBufferPromise = null;
  const profileBuffers = new Map();
  const soundDataPromise = profile ? Promise.resolve(null) : fetch('/sounds/thocky.wav').then((response) => {
    if (!response.ok) throw new Error('Could not load keyboard sound');
    return response.arrayBuffer();
  }).catch(() => null);
  const loadSoundBuffer = (code) => {
    if (!audio) return Promise.resolve(null);
    if (profile) {
      if (!profile.keys.includes(code)) return Promise.resolve(null);
      if (!profileBuffers.has(code)) {
        const promise = fetch(`/sound/${encodeURIComponent(profile.localFolder)}/${code}.wav`)
          .then((response) => response.ok ? response.arrayBuffer() : null)
          .then((data) => data && audio ? audio.decodeAudioData(data.slice(0)) : null)
          .catch(() => null);
        profileBuffers.set(code, promise);
      }
      return profileBuffers.get(code);
    }
    if (soundBuffer) return Promise.resolve(soundBuffer);
    if (!soundBufferPromise) {
      soundBufferPromise = soundDataPromise.then((data) => data && audio ? audio.decodeAudioData(data.slice(0)) : null)
        .then((buffer) => (soundBuffer = buffer));
    }
    return soundBufferPromise;
  };
  const unlockAudio = () => {
    if (!audio) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      audio = new AudioContext();
      if (!profile) loadSoundBuffer();
    }
    if (audio.state === 'suspended') {
      if (!audioResume) audioResume = audio.resume().catch(() => {}).finally(() => { audioResume = null; });
      return audioResume;
    }
  };
  const playKeySound = (code) => {
    if (!audio) return;
    if (audio.state === 'suspended') {
      unlockAudio().then(() => { if (audio?.state === 'running') playKeySound(code); });
      return;
    }
    if (audio.state !== 'running') return;
    const playBuffer = (buffer) => {
      if (!audio || audio.state !== 'running' || !buffer) return;
      const source = audio.createBufferSource();
      const gain = audio.createGain();
      source.buffer = buffer;
      gain.gain.value = 0.82;
      source.connect(gain).connect(audio.destination);
      source.onended = () => { source.disconnect(); gain.disconnect(); };
      source.start();
    };
    loadSoundBuffer(code).then(playBuffer);
  };
  const press = (c, v) => {
    const id = codeId(c);
    keys.forEach((k) => {
      if (k.id !== id) return;
      if (v && !k.t) k.soundPending = true;
      k.t = v;
    });
  };
  const tap = (k) => {
    k.t = 1;
    k.soundPending = true;
    clearTimeout(k.releaseTimer);
    k.releaseTimer = setTimeout(() => { k.t = 0; k.releaseTimer = null; }, 110);
  };
  audioControl.current = (enabled) => {
    soundEnabled.current = enabled;
    if (enabled) unlockAudio();
  };
  if (profile && autoDemo) unlockAudio();
  const onAudioGesture = () => unlockAudio();
  const onDown = (e) => { if (e.repeat) return; unlockAudio(); press(e.code, 1); last = performance.now(); };
  const onUp = (e) => press(e.code, 0);
  const onBlur = () => keys.forEach((k) => {
    k.t = 0; k.soundPending = false; clearTimeout(k.releaseTimer); k.releaseTimer = null;
  });
  addEventListener('pointermove', onMove); addEventListener('pointerdown', onAudioGesture); addEventListener('keydown', onDown); addEventListener('keyup', onUp); addEventListener('blur', onBlur);

  // tự gõ khi người dùng chưa chạm phím
  const demoCodes = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyJ', 'KeyK', 'KeyL', 'Space', 'Enter'];
  const demoKeys = demoCodes.map((code) => keys.find((key) => key.code === code && (!profile || profile.keys.includes(code)))).filter(Boolean);
  let demoIndex = 0;
  const iv = autoDemo && demoKeys.length
    ? setInterval(() => { if (!document.hidden) tap(demoKeys[demoIndex++ % demoKeys.length]); }, 560)
    : profile || reduce ? 0 : setInterval(() => {
      if (document.hidden || performance.now() - last < 2500) return;
      tap(keys[(Math.random() * keys.length) | 0]);
    }, 170);

  const clock = new THREE.Clock(); let raf = 0;
  const frame = () => {
    const t = clock.getElapsedTime();
    sx += (mx - sx) * 0.05; sy += (my - sy) * 0.05;
    root.rotation.y = -0.38 + sx * 0.5 + (reduce ? 0 : Math.sin(t * 0.4) * 0.1);
    root.rotation.x = sy * 0.22;
    root.position.y = reduce ? 0 : Math.sin(t * 0.9) * 0.12;
    for (const k of keys) {
      const previous = k.p;
      k.p += (k.t - k.p) * 0.4;
      k.g.position.y = Y0 - k.p * 0.2;
      k.capMaterial.emissive.setHex(k.p > 0.08 ? 0xd46c2f : 0x000000);
      k.capMaterial.emissiveIntensity = k.p > 0.08 ? 0.42 : 0;
      if (k.soundPending && k.p > previous) {
        k.soundPending = false;
        if (soundEnabled.current) playKeySound(k.code);
      }
    }
    const h = 0.66 + Math.sin(t * 0.3) * 0.14; // underglow trôi giữa xanh, tím, hồng
    ledM.color.setHSL(h, 0.85, 0.6); gm.color.setHSL(h, 0.85, 0.58); rim.color.setHSL((h + 0.08) % 1, 0.85, 0.6);
    renderer.render(scene, cam);
    raf = requestAnimationFrame(frame);
  };
  frame(); canvas.classList.add('on');

  return () => {
    cancelAnimationFrame(raf); clearInterval(iv); ro.disconnect(); mo.disconnect(); mq.removeEventListener('change', theme);
    keys.forEach((k) => clearTimeout(k.releaseTimer));
    removeEventListener('pointermove', onMove); removeEventListener('pointerdown', onAudioGesture); removeEventListener('keydown', onDown); removeEventListener('keyup', onUp); removeEventListener('blur', onBlur);
    audioControl.current = null;
    keys.forEach((key) => key.capMaterial.dispose());
    audio?.close();
    renderer.dispose();
  };
}

export default function KeyboardScene({ profile = null, autoDemo = false, visualizer = false } = {}) {
  const ref = useRef(null);
  const soundEnabled = useRef(Boolean(profile));
  const audioControl = useRef(null);
  const [soundOn, setSoundOn] = useState(Boolean(profile));
  useEffect(() => {
    let off = () => {}, dead = false;
    document.fonts.ready.then(() => { if (!dead) off = mount(ref.current, soundEnabled, audioControl, profile, autoDemo, visualizer); });
    return () => { dead = true; off(); };
  }, [profile?.id, autoDemo, visualizer]);
  const toggleSound = () => {
    const enabled = !soundOn;
    soundEnabled.current = enabled;
    audioControl.current?.(enabled);
    setSoundOn(enabled);
  };
  return (
    <div className="stage">
      <canvas ref={ref} aria-hidden="true" />
      <button className="sound-toggle" type="button" onClick={toggleSound} aria-pressed={soundOn}>
        {soundOn ? '♫ Âm thanh bật' : '♫ Bật âm thanh'}
      </button>
    </div>
  );
}
