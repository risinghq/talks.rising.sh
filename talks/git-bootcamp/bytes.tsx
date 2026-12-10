// The raw bytes of a git object as a hex dump: offset, sixteen bytes in hex,
// then the same bytes as text. The header up to the first NUL is marked, since
// it is what separates an object from its content.

const ROW = 16;

const printable = (b: number) => (b >= 0x20 && b < 0x7f ? String.fromCharCode(b) : "·");

export function Bytes({ hex, label }: { hex: string; label?: string }) {
  const bytes = (hex.match(/../g) ?? []).map((h) => Number.parseInt(h, 16));
  const header = bytes.indexOf(0);
  const cls = (k: number) => (k < header ? "hdr" : k === header ? "nul" : undefined);
  const rows = Array.from({ length: Math.ceil(bytes.length / ROW) }, (_, r) =>
    bytes.slice(r * ROW, r * ROW + ROW),
  );

  return (
    <figure className="bytes">
      {label && <figcaption>{label}</figcaption>}
      <pre>
        {rows.map((row, r) => (
          <div key={r}>
            <span className="off">{(r * ROW).toString(16).padStart(4, "0")}</span>
            <span className="hex">
              {row.map((b, k) => (
                <span key={k} className={cls(r * ROW + k)}>
                  {b.toString(16).padStart(2, "0")}
                </span>
              ))}
            </span>
            <span className="txt">
              {row.map((b, k) => (
                <span key={k} className={cls(r * ROW + k)}>
                  {printable(b)}
                </span>
              ))}
            </span>
          </div>
        ))}
      </pre>
    </figure>
  );
}
