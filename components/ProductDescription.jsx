'use client';

import { useId, useRef } from 'react';
import { ArrowUpRight, BookOpen, X } from 'lucide-react';

export default function ProductDescription({ model, children }) {
  const dialog = useRef(null);
  const titleId = useId();
  function openReader() {
    dialog.current.showModal();
    dialog.current.querySelector('article').scrollTop = 0;
  }

  return <>
    <button type="button" className="pdp-read" aria-haspopup="dialog" onClick={openReader}>
      <BookOpen size={17} aria-hidden="true" /> Đọc mô tả đầy đủ <ArrowUpRight size={16} aria-hidden="true" />
    </button>
    <dialog ref={dialog} className="pdp-reader" aria-labelledby={titleId}
      onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
      <div className="pdp-reader-sheet">
        <header>
          <div><span>Mô tả sản phẩm</span><h2 id={titleId}>{model}</h2></div>
          <button type="button" autoFocus onClick={() => dialog.current.close()} aria-label="Đóng mô tả"><X size={20} /></button>
        </header>
        <article tabIndex={0} aria-label="Nội dung mô tả">{children}</article>
      </div>
    </dialog>
  </>;
}
