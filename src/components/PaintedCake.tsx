import { assetUrl } from '../assetUrl'

export function PaintedCake({ flame, out }: { flame: number; out: boolean }) {
  return <div className="painted-cake">
    <div className="cake-aura" aria-hidden="true"/>
    <div className="cake-illustration">
      <img src={assetUrl('/art/cream-cake-clean.webp')} alt="蓝色奶油樱桃生日蛋糕"/>
      {!out && <svg className="painted-flame" viewBox="0 0 32 50" aria-hidden="true"
        style={{transform: `rotate(${Math.min(flame, 1) * 65}deg) scale(${1 - flame * .55})`}}>
        <path d="M16 47 Q-1 38 10 21 Q16 14 17 2 Q31 24 25 38 Q23 46 16 47Z" fill="#ffc578"/>
        <path d="M16 45 Q8 38 17 25 Q24 38 16 45Z" fill="#fff4bc"/>
      </svg>}
      {out && <span className="candle-smoke" aria-hidden="true"/>}
    </div>
  </div>
}
