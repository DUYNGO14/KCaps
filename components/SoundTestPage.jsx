'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import KeyboardScene from './KeyboardScene';
import PROFILES from '../data/sound-profiles.json';

const TAGS = ['Tất cả', 'Creamy', 'Thocky', 'Poppy', 'Clacky', 'Silent'];
const DEMO_KEYS = ['KeyA', 'KeyS', 'KeyD', 'Space', 'KeyJ', 'KeyK', 'Enter'];
const SAMPLE_KEYS = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyJ', 'KeyK', 'KeyL', 'Space', 'Enter'];
const LABELS = { Space: 'Space', Enter: 'Enter', Backspace: '⌫', ShiftLeft: 'Shift', ShiftRight: 'Shift' };
const keyLabel = (code) => LABELS[code] || code.replace(/^(Key|Digit)/, '');
const rankedProfiles = [...PROFILES].sort((a, b) => b.quality - a.quality || b.coverage - a.coverage);
const formatConfig = (profile) => [profile?.keyboard, profile?.switch, profile?.keycap, profile?.plate, profile?.foam, profile?.lube].filter(Boolean).join(' · ');

export default function SoundTestPage() {
  const [selectedId, setSelectedId] = useState(rankedProfiles[0]?.id || '');
  const [query, setQuery] = useState('');
  const [visible, setVisible] = useState(24);
  const [tag, setTag] = useState('Tất cả');
  const [sort, setSort] = useState('quality');
  const [favorites, setFavorites] = useState([]);
  const [favoritesReady, setFavoritesReady] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  const [listening, setListening] = useState(false);
  const [autoDemo, setAutoDemo] = useState(false);
  const [visualizerProfile, setVisualizerProfile] = useState(null);
  const [demoKey, setDemoKey] = useState('');
  const [status, setStatus] = useState('Chọn một profile rồi nhấn phím hoặc nút mẫu để nghe.');
  const [compareA, setCompareA] = useState(rankedProfiles[0]?.id || '');
  const [compareB, setCompareB] = useState(rankedProfiles[1]?.id || rankedProfiles[0]?.id || '');
  const audioRef = useRef(null);
  const demoCursor = useRef(0);
  const selected = PROFILES.find((profile) => profile.id === selectedId) || rankedProfiles[0];
  const profileA = PROFILES.find((profile) => profile.id === compareA) || rankedProfiles[0];
  const profileB = PROFILES.find((profile) => profile.id === compareB) || rankedProfiles[1] || rankedProfiles[0];
  const compareKey = ['KeyA', 'Space', 'Enter', ...SAMPLE_KEYS].find((code) => profileA?.keys.includes(code) && profileB?.keys.includes(code));

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('keyforge-sound-favorites') || '[]');
      if (Array.isArray(saved)) setFavorites(saved);
    } catch {}
    setFavoritesReady(true);
  }, []);

  useEffect(() => {
    if (favoritesReady) localStorage.setItem('keyforge-sound-favorites', JSON.stringify(favorites));
  }, [favorites, favoritesReady]);

  const profiles = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('vi');
    let result = rankedProfiles.filter((profile) => {
      const matchesTag = tag === 'Tất cả' || profile.tags.includes(tag.toLowerCase());
      const matchesFavorite = !showFavorites || favorites.includes(profile.id);
      const text = `${profile.name} ${profile.keyboard} ${profile.switch} ${profile.keycap} ${profile.author} ${profile.tags.join(' ')}`.toLocaleLowerCase('vi');
      return matchesTag && matchesFavorite && (!term || text.includes(term));
    });
    if (sort === 'coverage') result = [...result].sort((a, b) => b.coverage - a.coverage || b.quality - a.quality);
    if (sort === 'name') result = [...result].sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    if (sort === 'favorites') result = [...result].sort((a, b) => Number(favorites.includes(b.id)) - Number(favorites.includes(a.id)) || b.quality - a.quality);
    return result;
  }, [query, tag, sort, showFavorites, favorites]);

  useEffect(() => setVisible(24), [query, tag, sort, showFavorites]);

  const play = (profile, code, label = keyLabel(code)) => {
    if (!profile?.keys.includes(code)) {
      setStatus(`${profile?.name || 'Profile này'} chưa có bản thu cho phím ${label}.`);
      return;
    }
    audioRef.current?.pause();
    const audio = new Audio(`/sound/${encodeURIComponent(profile.localFolder)}/${code}.wav`);
    audio.volume = 0.85;
    audioRef.current = audio;
    setDemoKey(code);
    setStatus(`Đang phát ${profile.name} · ${label}`);
    audio.play().catch(() => setStatus('Không phát được âm thanh. Hãy thử lại.'));
  };

  const openVisualizer = (profile) => {
    const firstCode = DEMO_KEYS.find((code) => profile.keys.includes(code));
    setSelectedId(profile.id);
    setListening(false);
    setAutoDemo(false);
    setVisualizerProfile(profile);
    if (firstCode) play(profile, firstCode);
  };

  const compareProfile = (profile) => {
    setCompareA(profile.id);
    setCompareB(selectedId === profile.id ? (rankedProfiles.find((item) => item.id !== profile.id)?.id || profile.id) : selectedId);
    document.getElementById('sound-ab-picker')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  useEffect(() => {
    if (!listening || !selected) return;
    const onKeyDown = (event) => {
      if (event.repeat || event.target?.closest?.('input, textarea, select, button, [contenteditable="true"]')) return;
      if (selected.keys.includes(event.code)) {
        if (event.code === 'Space') event.preventDefault();
        play(selected, event.code);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [listening, selected]);

  useEffect(() => {
    if (!autoDemo || !selected) {
      setDemoKey('');
      return;
    }
    const available = DEMO_KEYS.filter((code) => selected.keys.includes(code));
    if (!available.length) return;
    demoCursor.current = 0;
    const step = () => {
      const code = available[demoCursor.current % available.length];
      demoCursor.current += 1;
      play(selected, code, keyLabel(code));
    };
    step();
    const timer = window.setInterval(step, 520);
    return () => window.clearInterval(timer);
  }, [autoDemo, selectedId]);

  useEffect(() => () => audioRef.current?.pause(), []);

  const toggleFavorite = (profile) => setFavorites((current) => current.includes(profile.id) ? current.filter((id) => id !== profile.id) : [...current, profile.id]);
  const share = async (profile) => {
    const url = new URL(window.location.href);
    url.searchParams.set('profile', profile.id);
    try {
      await navigator.clipboard.writeText(url.toString());
      setStatus('Đã sao chép liên kết profile.');
    } catch {
      window.prompt('Sao chép liên kết profile này:', url.toString());
    }
  };

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('profile');
    if (id && PROFILES.some((profile) => profile.id === id)) setSelectedId(id);
  }, []);

  useEffect(() => {
    if (!visualizerProfile) return;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event) => { if (event.key === 'Escape') setVisualizerProfile(null); };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      audioRef.current?.pause();
    };
  }, [visualizerProfile]);

  return <>
  <main className="sound-test-page">
    <section className="sound-test-hero">
      <div className="sound-test-hero-inner">
        <span className="eyebrow"><i /> KCAPZ SOUND LAB</span>
        <h1>Tìm đúng chất âm<br /><em>cho bàn phím của bạn.</em></h1>
        <p>Tìm theo bàn phím, switch, keycap, tag hoặc người chia sẻ. Nghe từng phím từ các bản thu trong thư viện.</p>
        <div className="sound-test-search-row">
          <label className="sound-test-search"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm Wave75, switch, keycap, tác giả…" aria-label="Tìm sound profile" /><kbd>⌕</kbd></label>
          <a className="button button-dark" href="#sound-profiles">Khám phá profile <span>↓</span></a>
        </div>
        <div className="sound-hero-stats"><span><strong>{PROFILES.length}</strong> profile</span><span><strong>{PROFILES.reduce((sum, profile) => sum + profile.keys.length, 0).toLocaleString('vi-VN')}</strong> mẫu phím</span><span><strong>{favorites.length}</strong> yêu thích</span></div>
      </div>
      <div className="sound-hero-mark" aria-hidden="true">K—SOUND<br /><span>LISTEN CLOSELY</span></div>
    </section>

    <section className="sound-test-content">
      <div className="sound-test-toolbar">
        <div className="sound-tag-filters" aria-label="Lọc theo chất âm">{TAGS.map((item) => <button type="button" key={item} className={tag === item ? 'is-active' : ''} onClick={() => setTag(item)}>{item}</button>)}</div>
        <div className="sound-sort-wrap"><label htmlFor="sound-sort">Sắp xếp</label><select id="sound-sort" value={sort} onChange={(event) => setSort(event.target.value)}><option value="quality">Chất lượng cao</option><option value="coverage">Độ phủ phím</option><option value="name">Tên A–Z</option><option value="favorites">Yêu thích trước</option></select><button type="button" className={`favorite-filter ${showFavorites ? 'is-active' : ''}`} onClick={() => setShowFavorites((value) => !value)}>♡ Yêu thích ({favorites.length})</button></div>
      </div>

      <div className="sound-test-layout">
        <div className="sound-results-column" id="sound-profiles">
          <div className="sound-results-heading"><div><span className="eyebrow">SOUND MAPS</span><h2>Khám phá âm gõ</h2></div><span>{profiles.length} / {PROFILES.length} profiles</span></div>
          <div className="sound-results-list">{profiles.slice(0, visible).map((profile) => <article className={`sound-result-card ${profile.id === selectedId ? 'is-selected' : ''}`} key={profile.id}>
            <button type="button" className="sound-result-main" onClick={() => { setSelectedId(profile.id); setAutoDemo(false); setStatus('Đã chọn profile. Nhấn phím mẫu hoặc bật nghe theo bàn phím.'); }}>
              <span className="result-play">{profile.id === selectedId && audioRef.current && !audioRef.current.paused ? '♫' : '▶'}</span>
              <span className="result-copy"><strong>{profile.name}</strong><small>{formatConfig(profile)}</small><span className="result-tags">{profile.tags.map((item) => <i className={`sound-tag-${item}`} key={item}>{item}</i>)}</span></span>
              <span className="result-quality"><strong>{profile.quality}</strong><small>{profile.coverage}% phím</small></span>
            </button>
            <button type="button" className={`result-favorite ${favorites.includes(profile.id) ? 'is-favorite' : ''}`} onClick={() => toggleFavorite(profile)} aria-label={favorites.includes(profile.id) ? 'Bỏ yêu thích' : 'Thêm yêu thích'}>{favorites.includes(profile.id) ? '♥' : '♡'}</button>
            <div className="sound-result-actions"><button type="button" onClick={() => openVisualizer(profile)}>⌨ Nghe thử</button><button type="button" onClick={() => compareProfile(profile)}>⇄ So sánh</button></div>
          </article>)}</div>
          {profiles.length > visible && <button className="sound-load-more" type="button" onClick={() => setVisible((count) => count + 24)}>Tải thêm profile <span>↓</span></button>}
          {!profiles.length && <div className="sound-no-results"><h3>Không tìm thấy profile</h3><p>Thử từ khóa khác hoặc đặt lại bộ lọc.</p><button className="button button-outline" type="button" onClick={() => { setQuery(''); setTag('Tất cả'); setShowFavorites(false); }}>Đặt lại bộ lọc</button></div>}
        </div>

        <aside className="sound-player-column">
          <section className="now-playing-card">
            <div className="now-playing-top"><span className="sound-live"><i /> NOW PLAYING</span><button type="button" className={`player-favorite ${favorites.includes(selected.id) ? 'is-favorite' : ''}`} onClick={() => toggleFavorite(selected)} aria-label="Yêu thích profile">{favorites.includes(selected.id) ? '♥' : '♡'}</button></div>
            <div className={`player-art ${autoDemo ? 'is-demo' : ''}`}><div className="player-disc"><span>⌨</span></div><div className="player-wave">{Array.from({ length: 31 }, (_, i) => <i key={i} style={{ '--bar': `${18 + ((i * 37) % 75)}%` }} />)}</div><span className="player-art-label">{autoDemo ? 'AUTO DEMO' : 'SOUND PROFILE'}</span></div>
            <div className="player-profile-title"><div><span className="eyebrow">PROFILE ĐANG CHỌN</span><h2>{selected.name}</h2></div><button type="button" className="share-profile" onClick={() => share(selected)}>Chia sẻ ↗</button></div>
            <p className="player-config">{formatConfig(selected)}</p>
            <div className="player-tags">{selected.tags.map((item) => <span className={`sound-tag-${item}`} key={item}>{item}</span>)}<span>{selected.coverage}% phím đã thu</span></div>
            <div className="sample-key-picker" aria-label="Phát âm thanh theo phím">{SAMPLE_KEYS.map((code) => <button type="button" key={code} className={`${demoKey === code ? 'is-playing' : ''} ${code === 'Space' ? 'is-space' : ''} ${code === 'Enter' ? 'is-enter' : ''}`} onClick={() => play(selected, code)}>{keyLabel(code)}</button>)}</div>
            <p className="player-status" aria-live="polite">{status}</p>
            <div className="player-actions"><button type="button" className={`button ${listening ? 'button-light' : 'button-dark'}`} onClick={() => { setListening((value) => !value); setStatus(listening ? 'Đã tắt nghe theo phím gõ.' : 'Đang nghe phím gõ. Thử gõ một phím bất kỳ.'); }}><span>{listening ? 'Ⅱ' : '⌨'}</span>{listening ? 'Tắt nghe theo phím' : 'Nghe theo phím gõ'}</button><button type="button" className={`auto-demo-button ${autoDemo ? 'is-on' : ''}`} onClick={() => { setAutoDemo((value) => !value); setStatus(autoDemo ? 'Đã dừng đoạn gõ mẫu.' : 'Đang phát đoạn gõ mẫu.'); }}>{autoDemo ? '■ Dừng demo' : '▶ Auto demo'}</button></div>
          </section>

          <SpeakerCalibration profiles={rankedProfiles} play={play} />
          <section className="compare-card" id="sound-ab-picker">
            <div className="compare-heading"><span className="eyebrow">A/B PICKER</span><h3>So sánh hai chất âm</h3><p>Chuyển qua lại giữa hai profile với cùng một phím mẫu.</p></div>
            <div className="compare-selects"><label><span>A</span><select value={compareA.id} onChange={(event) => setCompareA(event.target.value)}>{rankedProfiles.map((profile) => <option key={profile.id} value={profile.id}>{profile.name}</option>)}</select></label><label><span>B</span><select value={compareB.id} onChange={(event) => setCompareB(event.target.value)}>{rankedProfiles.map((profile) => <option key={profile.id} value={profile.id}>{profile.name}</option>)}</select></label></div>
            <div className="compare-preview"><button type="button" disabled={!compareKey} onClick={() => play(profileA, compareKey, `A · ${keyLabel(compareKey)}`)}>▶ Nghe A</button><span>{compareKey ? `↔ ${keyLabel(compareKey)}` : 'Không có phím chung'}</span><button type="button" disabled={!compareKey} onClick={() => play(profileB, compareKey, `B · ${keyLabel(compareKey)}`)}>▶ Nghe B</button></div>
          </section>
        </aside>
      </div>
    </section>
  </main>
  {visualizerProfile && createPortal(<div className="sound-visualizer-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setVisualizerProfile(null); }}>
    <section className="sound-visualizer-dialog" role="dialog" aria-modal="true" aria-label={`Nghe thử ${visualizerProfile.name}`}>
      <button type="button" className="sound-visualizer-close" onClick={() => setVisualizerProfile(null)} aria-label="Đóng mô hình">×</button>
      <div className="sound-visualizer-title"><span className="eyebrow">NOW PLAYING</span><h2>{visualizerProfile.keyboard}</h2><button type="button" className="visualizer-favorite" onClick={() => toggleFavorite(visualizerProfile)}>{favorites.includes(visualizerProfile.id) ? '♥ Đã thích' : '♡ Yêu thích'}</button><p>{formatConfig(visualizerProfile)}</p></div>
      <div className="sound-visualizer-scene"><KeyboardScene profile={visualizerProfile} autoDemo visualizer /></div>
      <div className="sound-visualizer-caption"><span>ĐANG TỰ ĐỘNG GÕ · ÂM THANH ĐÚNG PROFILE</span><span>{visualizerProfile.coverage}% phím đã thu</span></div>
    </section>
  </div>, document.body)}
  </>;
}

function SpeakerCalibration({ profiles, play }) {
  const [playingTag, setPlayingTag] = useState('');
  const standards = [
    { tag: 'creamy', name: 'Creamy', note: 'Trầm ấm, dày, mềm' },
    { tag: 'thocky', name: 'Thocky', note: 'Trầm chắc, rõ lực gõ' },
    { tag: 'clacky', name: 'Clacky', note: 'Cao, đanh, sạch' },
  ];
  return <section className="calibration-card">
    <div><span className="eyebrow">SPEAKER CALIBRATION</span><h3>Hiệu chỉnh loa trước khi nghe</h3><p>Nghe ba mẫu chuẩn để chỉnh âm lượng tai nghe hoặc loa. Bắt đầu ở mức nhỏ.</p></div>
    <div className="calibration-samples">{standards.map((sample) => {
      const profile = profiles.find((item) => item.tags.includes(sample.tag) && item.keys.includes('KeyA')) || profiles.find((item) => item.tags.includes(sample.tag));
      return <button type="button" key={sample.tag} onClick={() => { setPlayingTag(sample.tag); play(profile, profile?.keys.includes('KeyA') ? 'KeyA' : profile?.keys[0], sample.name); }}><span className="calibration-play">{playingTag === sample.tag ? '♫' : '▶'}</span><span><strong>{sample.name}</strong><small>{sample.note}</small></span></button>;
    })}</div>
    <ul><li>Nếu creamy/thocky bị ù, giảm âm lượng hoặc tắt bass boost.</li><li>Nếu clacky bị chói, giảm treble hoặc đổi tai nghe.</li><li>Nếu cả ba mẫu đều nhỏ, tăng âm lượng vừa đủ.</li></ul>
  </section>;
}
