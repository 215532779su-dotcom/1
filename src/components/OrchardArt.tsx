import { Spark } from './SpaceArt'
import { assetUrl } from '../assetUrl'

export function OrchardArt({ ready, onApple }: { ready: boolean; onApple: () => void }) {
  const tree = {href: assetUrl('/art/star-tree.webp'), x: 10, y: 0, width: 540, height: 401}
  return <svg viewBox="0 0 560 415" className={`orchard-art painted-orchard ${ready ? 'orchard-ready' : ''}`} role="group" aria-label="手绘星光果树">
    <defs>
      <clipPath id="leaf-fringe-a"><path d="M26 186 Q57 146 94 139 L111 157 Q67 168 42 206Z"/></clipPath>
      <clipPath id="leaf-fringe-b"><path d="M172 47 Q230 9 273 12 L282 31 Q220 34 192 65Z"/></clipPath>
      <clipPath id="leaf-fringe-c"><path d="M458 153 Q514 172 539 207 L524 222 Q499 186 452 173Z"/></clipPath>
    </defs>
    <image {...tree}/>
    {['a','b','c'].map((edge, i) => <g key={edge} clipPath={`url(#leaf-fringe-${edge})`} aria-hidden="true">
      <image {...tree} className="leaf-edge-breeze" style={{animationDelay: `${i * -.9}s`}}/>
    </g>)}
    <g transform="translate(380 140)">
      <g className="painted-fruit" role="button" tabIndex={ready ? 0 : -1}
        aria-label="点击苹果，看看它藏着什么" onClick={ready ? onApple : undefined}
        onKeyDown={e => { if (ready && (e.key === 'Enter' || e.key === ' ')) {e.preventDefault(); onApple()} }}>
        <g className="fruit-speed-lines" fill="none" stroke="#fce9be" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M-28 -39 Q-30 -25 -29 -14 M-16 -47 Q-18 -34 -17 -26 M28 -33 L26 -15"/>
        </g>
        <image href={assetUrl('/art/painted-apple.webp')} x="-25" y="-24" width="50" height="44" preserveAspectRatio="xMidYMid meet"/>
      </g>
    </g>
    <g transform="translate(390 344)" className="painted-splash" aria-hidden="true">
      {[[-48,-9],[-34,-19],[-22,-12],[21,-15],[35,-21],[49,-8]].map(([dx, dy], i) => {
        return <g key={i} className="painted-spark" style={{
          '--mid-x': `${dx * .47}px`, '--mid-y': `${dy - 2}px`,
          '--end-x': `${dx}px`, '--end-y': `${dy}px`,
          '--fall-x': `${dx * 1.13}px`, '--fall-y': `${dy + 6}px`,
          '--jet-delay': `${4.6 + (i % 3) * .045}s`
        } as React.CSSProperties}>
          <Spark size={[.3,.4,.24,.32,.38,.23][i]} color="#fff0ae"/>
        </g>
      })}
    </g>
  </svg>
}
