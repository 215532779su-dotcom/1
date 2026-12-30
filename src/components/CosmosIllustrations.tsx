export function CosmosHero() {
  return <svg viewBox="0 0 540 360" className="cosmos-hero" aria-hidden="true">
    <defs>
      <filter id="pencil-edge" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency=".055" numOctaves="3" result="noise"/>
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.8" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <linearGradient id="chalk-gold" x2="1" y2="1"><stop stopColor="#fff6cb"/><stop offset="1" stopColor="#e8be86"/></linearGradient>
      <linearGradient id="chalk-planet" x2="1" y2="1"><stop stopColor="#f3b8b4"/><stop offset=".5" stopColor="#b79ed6"/><stop offset="1" stopColor="#77c6df"/></linearGradient>
      <clipPath id="hero-planet-clip"><circle cx="407" cy="215" r="28"/></clipPath>
    </defs>
    <g filter="url(#pencil-edge)" strokeLinecap="round" strokeLinejoin="round">
      <path d="M87 237 C46 182 112 82 207 55 C304 23 411 50 442 112 C478 183 403 264 302 288 C205 313 112 292 87 237Z"
        fill="none" stroke="#c4ecf0" strokeWidth="2" opacity=".8"/>
      <path d="M89 240 C46 181 113 86 207 58 C309 27 413 53 443 115" fill="none" stroke="#d8f5ee" strokeWidth=".9" opacity=".65"/>
      <path d="M245 84 L254 149 L285 119 L268 155 L326 161 L270 171 L292 198 L259 179 L246 241 L236 178 L204 201 L225 173 L169 163 L225 152 L203 123 L236 145Z"
        fill="url(#chalk-gold)" stroke="#fff1b5" strokeWidth="2"/>
      <path d="M245 94 L250 155 L278 132 L259 161 L308 162 L261 167 L282 190 L253 172 L245 227 L240 170 L214 191 L233 168 L185 163 L233 157 L215 135 L240 151Z"
        fill="none" stroke="#fff7d7" strokeWidth="1" opacity=".9"/>
      <path d="M344 69 Q375 79 370 104 Q361 129 328 122 Q316 118 313 111 Q340 115 352 97 Q361 81 344 69Z"
        fill="#e6b4cf" stroke="#ffe4b2" strokeWidth="2"/>
      <ellipse cx="407" cy="215" rx="46" ry="10" transform="rotate(-20 407 215)" fill="none" stroke="#f5ceac" strokeWidth="3"/>
      <circle cx="407" cy="215" r="28" fill="url(#chalk-planet)" stroke="#f4d6bd" strokeWidth="1.6"/>
      <g clipPath="url(#hero-planet-clip)" fill="none" stroke="#ffe4b3" opacity=".65" strokeWidth="2">
        <path d="M375 204 Q407 193 441 201 M373 214 Q412 202 441 212 M377 226 Q411 215 439 225"/>
      </g>
      <path d="M364 229 Q401 232 451 200" fill="none" stroke="#f3d0b1" strokeWidth="3"/>
      <path d="M123 171 Q145 150 160 117 M128 179 Q151 162 166 121" fill="none" stroke="#efd8a8" strokeWidth="1.5" strokeDasharray="3 5"/>
      {[[119,188,11],[182,85,9],[304,63,8],[393,124,10],[154,251,8],[346,266,10],[462,164,7]].map(([x,y,r], i) =>
        <path key={x} d={Array.from({length: 10}, (_, n) => {
          const a = -Math.PI / 2 + n * Math.PI / 5, rad = n % 2 ? r * .43 : r
          return `${n ? 'L' : 'M'}${x + Math.cos(a) * rad} ${y + Math.sin(a) * rad}`
        }).join(' ') + 'Z'} fill={['#efc1dd','#f9df9a','#a7e1e9'][i % 3]} stroke="#ffedc4" strokeWidth=".8"/>)}
    </g>
  </svg>
}
