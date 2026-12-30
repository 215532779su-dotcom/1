export function GraduationScene({ onReplay }: { onReplay: () => void }) {
  return <section className="graduation-scene scene-enter">
    <div className="cap-glow" aria-hidden="true"/>
    <svg className="graduation-cap" viewBox="0 0 400 280" role="img" aria-label="手绘深色学士帽">
      <defs>
        <linearGradient id="cap-top" x2=".85" y2="1"><stop stopColor="#555962"/><stop offset=".5" stopColor="#30343c"/><stop offset="1" stopColor="#181c24"/></linearGradient>
        <linearGradient id="cap-band" x2=".8" y2="1"><stop stopColor="#444852"/><stop offset="1" stopColor="#171a22"/></linearGradient>
        <filter id="cap-grain" x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="4" result="noise"/>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" xChannelSelector="R" yChannelSelector="G"/>
          <feGaussianBlur stdDeviation=".38"/>
        </filter>
      </defs>
      <g filter="url(#cap-grain)">
        <path d="M103 116 L112 182 Q147 213 204 215 Q261 215 291 184 L299 115Z" fill="url(#cap-band)" stroke="#272a33" strokeWidth="2"/>
        <path d="M118 181 Q170 207 207 204 Q258 204 287 182" fill="none" stroke="#64646b" strokeWidth="1.5" opacity=".6"/>
        <path d="M34 98 Q113 74 199 43 Q277 68 365 96 Q289 122 205 151 Q115 126 34 103Z" fill="url(#cap-top)" stroke="#222630" strokeWidth="2.5" strokeLinejoin="round"/>
        <path d="M38 101 Q125 124 204 147 Q287 121 361 98" fill="none" stroke="#65666b" strokeWidth="2" opacity=".65"/>
        <path d="M198 94 Q247 91 315 105 Q327 117 326 161" fill="none" stroke="#ddc58e" strokeWidth="3.5" strokeLinecap="round"/>
        <ellipse cx="198" cy="94" rx="6" ry="3" fill="#bda572"/>
        <path d="M325 155 Q318 159 319 170 Q315 185 313 202 Q327 208 338 202 Q336 179 331 169 Q333 160 325 155Z" fill="#c6a76e" stroke="#93774e" strokeWidth="1.5"/>
        <path d="M322 173 L318 199 M326 174 L326 202 M330 174 L334 200" fill="none" stroke="#f1d39a" strokeWidth="1.3"/>
      </g>
    </svg>
    <div className="ending"><h3>昭昭如愿，万事胜意！</h3>
      <button className="primary" onClick={onReplay}>重温生日惊喜</button></div>
  </section>
}
