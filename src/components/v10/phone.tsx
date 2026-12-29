/** A phone made with CSS. The dark layers behind the screen give it a real side when it turns. */
export default function Phone({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`v10-phone ${className}`}>
      {Array.from({ length: 9 }, (_, index) => <i key={index} aria-hidden="true" className="v10-layer" style={{ transform: `translateZ(calc(var(--pw) * ${-0.0085 * (index + 1)}))` }} />)}
      <div className="v10-body"><div className="v10-glass">{children}</div></div>
    </div>
  );
}
