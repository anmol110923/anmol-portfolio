// Dappled-light shadows: soft blurred shapes that sway slowly,
// like leaves moving in front of a window.
const leaves = [
  { l: "-6%", t: "-8%", w: 34, h: 9, r: 28, d: 0 },
  { l: "8%", t: "4%", w: 20, h: 6, r: -14, d: 2 },
  { l: "-3%", t: "20%", w: 24, h: 7, r: 40, d: 4 },
  { l: "14%", t: "16%", w: 12, h: 4, r: 60, d: 1 },
  { l: "74%", t: "-6%", w: 30, h: 9, r: -30, d: 3 },
  { l: "86%", t: "8%", w: 18, h: 5, r: 18, d: 5 },
  { l: "66%", t: "12%", w: 14, h: 4, r: -48, d: 2.5 },
  { l: "92%", t: "24%", w: 16, h: 5, r: 34, d: 1.5 },
];

export default function LeafShadows() {
  return (
    <div className="leaves" aria-hidden="true">
      {leaves.map((x, i) => (
        <span
          key={i}
          style={{
            left: x.l,
            top: x.t,
            width: `${x.w}vw`,
            height: `${x.h}vw`,
            transform: `rotate(${x.r}deg)`,
            animationDelay: `-${x.d}s`,
          }}
        />
      ))}
    </div>
  );
}
