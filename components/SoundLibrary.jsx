'use client';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import PROFILES from '../data/sound-profiles.json';

const featured = [...PROFILES].sort((a, b) => b.quality - a.quality || b.coverage - a.coverage);
const keySamples = [{ code: 'KeyA', label: 'A' }, { code: 'Space', label: 'Space' }, { code: 'Enter', label: 'Enter' }];

export default function SoundLibrary() {
  const [selectedId, setSelectedId] = useState(featured[0]?.id || '');
  const [query, setQuery] = useState('');
  const [visible, setVisible] = useState(6);
  const [listening, setListening] = useState(false);
  const [status, setStatus] = useState('Chọn một profile để nghe thử âm từng phím.');
  const audioRef = useRef(null);
  const selected = PROFILES.find((profile) => profile.id === selectedId) || featured[0];

  const results = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('vi');
    return featured.filter((profile) => !term || `${profile.name} ${profile.keyboard} ${profile.switch} ${profile.author} ${profile.tags.join(' ')}`.toLocaleLowerCase('vi').includes(term));
  }, [query]);

  const play = (profile, code) => {
    if (!profile?.keys.includes(code)) {
      setStatus(`Profile này chưa có bản thu cho phím ${code === 'Space' ? 'Space' : code.replace(/^Key/, '')}.`);
      return;
    }
    audioRef.current?.pause();
    const audio = new Audio(`/sound/${encodeURIComponent(profile.localFolder)}/${code}.wav`);
    audio.volume = 0.85;
    audioRef.current = audio;
    audio.play().then(() => setStatus(`Đang phát ${profile.name} · ${code === 'Space' ? 'Space' : code.replace(/^Key/, '')}`)).catch(() => setStatus('Không phát được âm thanh. Hãy thử lại.'));
  };

  useEffect(() => {
    if (!listening) return;
    const onKeyDown = (event) => {
      if (event.repeat || event.target?.closest?.('input, textarea, select, button, [contenteditable="true"]')) return;
      if (selected?.keys.includes(event.code)) {
        if (event.code === 'Space') event.preventDefault();
        play(selected, event.code);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [listening, selected]);

  useEffect(() => () => audioRef.current?.pause(), []);

  return <section className="section-wrap sound-section" id="sound-library">
    <div className="section-heading sound-heading">
      <div><span className="eyebrow">REAL BUILDS · REAL SOUND</span><h2>Âm gõ thật, từ những build thật.</h2><p>Nghe từng phím được thu từ cộng đồng, rồi chọn cấu hình hợp với tai bạn.</p></div>
      <Link className="sound-stat sound-stat-link" href="/sound-test"><strong>{PROFILES.length}</strong><span>sound profile<br />Mở sound test ↗</span></Link>
    </div>

    <div className="sound-studio">
      <div className="sound-feature">
        <div className="sound-feature-top"><span className="sound-live"><i /> PROFILE ĐANG CHỌN</span><span className="quality-score">{selected?.quality || '—'}<small>/100</small></span></div>
        <h3>{selected?.name || 'Sound profile'}</h3>
        <p className="sound-config">{[selected?.keyboard, selected?.switch, selected?.keycap].filter(Boolean).join(' · ')}</p>
        <div className="sound-tags">{(selected?.tags || []).slice(0, 3).map((tag) => <span key={tag}>{tag}</span>)}<span>{selected?.coverage || 0}% phím đã thu</span></div>
        <div className="sample-controls">
          {keySamples.map((sample) => <button key={sample.code} type="button" onClick={() => play(selected, sample.code)}><span>▶</span>{sample.label}</button>)}
        </div>
        <p className="audio-status" aria-live="polite">{status}</p>
        <button className={`typing-audio-toggle ${listening ? 'is-on' : ''}`} type="button" onClick={() => { setListening((on) => !on); setStatus(listening ? 'Đã tắt nghe theo phím gõ.' : 'Đang nghe phím bạn gõ. Thử A, Space hoặc Enter.'); }} aria-pressed={listening}>
          <span>{listening ? '●' : '⌨'}</span>{listening ? 'Đang nghe phím gõ' : 'Bật nghe khi gõ'}
        </button>
      </div>
      <div className="sound-browse">
        <div className="sound-browse-head"><div><span className="eyebrow">SOUND MAPS</span><h3>Khám phá profile</h3></div><span>{results.length} bản thu</span></div>
        <label className="sound-search"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => { setQuery(event.target.value); setVisible(6); }} placeholder="Tìm bàn phím, switch, chất âm..." aria-label="Tìm sound profile" /></label>
        <div className="sound-profile-list">{results.slice(0, visible).map((profile, index) => <button className={`sound-profile-row ${profile.id === selectedId ? 'is-selected' : ''}`} type="button" key={profile.id} onClick={() => { setSelectedId(profile.id); setStatus('Đã chọn profile. Bấm A, Space hoặc Enter để nghe.'); }}>
          <span className="sound-index">{String(index + 1).padStart(2, '0')}</span><span className="sound-row-copy"><strong>{profile.name}</strong><small>{profile.keyboard} · {profile.switch}</small></span><span className="sound-row-score">{profile.quality}</span><span className="sound-row-play" aria-hidden="true">↗</span>
        </button>)}</div>
        {results.length > visible && <button className="sound-more" type="button" onClick={() => setVisible((count) => count + 8)}>Xem thêm profile <span>↓</span></button>}
      </div>
    </div>
  </section>;
}
