'use client';

export default function KeyboardLayout({ layout, tested, pressed, onTestKey }) {
  return (
    <div className="keyboard-tester-scroll">
      <div
        className="keyboard-tester-board"
        data-layout={layout.id}
        role="group"
        aria-label={`Bố cục bàn phím ${layout.label}`}
        style={{
          '--keyboard-columns': layout.columns,
          '--keyboard-row-count': layout.rows.length,
          minWidth: `${Math.min(layout.columns * 9 + 40, 1120)}px`,
          maxWidth: `${Math.min(layout.columns * 13 + 40, 1120)}px`,
        }}
      >
        {layout.rows.map((row, rowIndex) => row.map(item => {
          const isTested = tested.has(item.code);
          const isPressed = pressed.has(item.code);
          return (
            <button
              className={`keyboard-tester-key${isTested ? ' is-tested' : ''}${isPressed ? ' is-pressed' : ''}`}
              type="button"
              key={item.code}
              style={{ gridColumn: `${item.column} / span ${item.span}`, gridRow: `${rowIndex + 1} / span ${item.height}` }}
              aria-label={`${item.label}${isTested ? ', đã nhận phím' : ', chưa thử'}`}
              aria-pressed={isTested}
              onClick={(event) => { onTestKey(item.code); event.currentTarget.blur(); }}
            >
              <span>{item.label}</span>
            </button>
          );
        }))}
      </div>
    </div>
  );
}
