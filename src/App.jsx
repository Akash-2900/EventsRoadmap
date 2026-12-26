import { useLayoutEffect, useRef, useState } from "react";
import "./App.css";

// Edit your events here
const YEARS = [
  { year: 2024, x: 16, events: [
    { date: "05 SEP", title: "Cyber Security Technology", place: "Seminar Hall, SNU" },
    { date: "09 NOV", title: "403: Permission Denied", place: "Lab A-205, SNU" },
  ]},
  { year: 2025, x: 86, events: [
    { date: "17 APR", title: "Phantom Breach CTF", place: "GNIT" },
    { date: "11 NOV", title: "Orientation Protocol Initiated", place: "B-209, SNU" },
  ]},
  { year: 2026, x: 34, events: [
    { date: "11 JAN", title: "Network & Network Security", place: "Google Meet" },
    { date: "18 DEC", title: "Club Orientation 2026–27", place: "Google Meet" },
  ]},
  { year: 2027, x: 94, events: [] },
];

// Smooth S-curve through a list of points
const curve = (pts) =>
  pts.slice(1).reduce((d, p, i) => {
    const a = pts[i];
    const mid = (a.y + p.y) / 2;
    return `${d} C ${a.x} ${mid}, ${p.x} ${mid}, ${p.x} ${p.y}`;
  }, `M ${pts[0].x} ${pts[0].y}`);

const Waves = ({ className }) => (
  <svg className={`zd-waves ${className}`} viewBox="0 0 300 300" aria-hidden="true">
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d={`M ${300 - i * 9} 0 C ${230 - i * 12} ${90 + i * 4}, ${110 - i * 6} ${130 + i * 7}, 0 ${60 + i * 15}`} />
    ))}
  </svg>
);

export default function EventsRoadmap() {
  const listRef = useRef(null);
  const [line, setLine] = useState({ dots: [], h: 0 });
  const now = new Date().getFullYear();

  // Draw the dotted path through the rows, and redraw on resize
  useLayoutEffect(() => {
    const list = listRef.current;
    const draw = () => {
      const rows = [...list.querySelectorAll(".zd-row")];
      const pts = rows.map((r, i) => ({ x: YEARS[i].x, y: r.offsetTop + r.offsetHeight / 2 }));
      const h = list.offsetHeight;
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", curve([{ x: 8, y: 0 }, ...pts, { x: 108, y: h }]));
      const length = path.getTotalLength();
      const dots = Array.from({ length: Math.floor(length / 10) + 1 }, (_, i) => path.getPointAtLength(i * 10));
      setLine({ dots, h });
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(list);
    return () => ro.disconnect();
  }, []);

  return (
    <section className="zd-roadmap">
      <Waves className="zd-waves-top" />
      <Waves className="zd-waves-bottom" />

      <div className="zd-wrap">
        <header className="zd-header">
          <div>
            <p className="zd-brand">ZERODAY ALLIANCE</p>
            <h1>Events roadmap</h1>
            <p className="zd-sub">Selected past events and a look at what’s ahead.</p>
          </div>
          <div className="zd-range">
            <span>TIMELINE</span>
            <strong>{YEARS[0].year} — {YEARS.at(-1).year}</strong>
          </div>
        </header>

        <div className="zd-list" ref={listRef}>
          <svg className="zd-path" width="180" height={line.h} aria-hidden="true">
            {line.dots.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r="1.6" style={{ animationDelay: `${i * 25}ms` }} />
            ))}
          </svg>

          {YEARS.map(({ year, x, events }, i) => {
            const status = year < now ? "past" : year > now ? "future" : "current";
            return (
              <div className={`zd-row is-${status}`} key={year} style={{ "--i": i, "--x": `${x}px` }}>
                <div className="zd-year">
                  <h2>{year}</h2>
                  <span>{status === "current" ? "CURRENT YEAR" : status.toUpperCase()}</span>
                </div>
                <div className="zd-track" aria-hidden="true"><i /><b /></div>
                <div className="zd-card">
                  {events.length ? (
                    <ul>
                      {events.map((e) => (
                        <li key={e.title}>
                          <time>{e.date}</time>
                          <div><h3>{e.title}</h3><p>{e.place}</p></div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="zd-empty">
                      <small>UPCOMING</small>
                      <h3>No events announced yet</h3>
                      <p>Check back for future event dates.</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <footer className="zd-footer">
        <div className="zd-wrap">
          <span>ZERODAY ALLIANCE &nbsp;/&nbsp; EVENT ARCHIVE</span>
          <p>Dates for upcoming events are subject to change.</p>
        </div>
      </footer>
    </section>
  );
}
