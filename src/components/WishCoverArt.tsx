import { assetUrl } from '../assetUrl'

export function WishCoverArt({ open }: { open: boolean }) {
  return <>
    <img className="open-envelope-art" src={assetUrl('/art/open-envelope.webp')} alt=""/>
    <svg className={`closed-envelope-art ${open ? 'flap-open' : ''}`} viewBox="0 0 350 440" aria-hidden="true">
      <defs>
        <linearGradient id="cover-paper" x2=".85" y2="1"><stop stopColor="#f8f5ec"/><stop offset="1" stopColor="#e6e2d8"/></linearGradient>
        <linearGradient id="wax-pink"><stop stopColor="#e9a6b7"/><stop offset=".5" stopColor="#f3c4cc"/><stop offset="1" stopColor="#d992a6"/></linearGradient>
        <linearGradient id="ribbon-cream"><stop stopColor="#e4daca"/><stop offset=".48" stopColor="#fffaf0"/><stop offset="1" stopColor="#d6ccba"/></linearGradient>
        <filter id="cover-shadow" x="-15%" y="-10%" width="130%" height="125%">
          <feDropShadow dx="1" dy="4" stdDeviation="5" floodColor="#554c40" floodOpacity=".22"/>
        </filter>
        <filter id="cover-pencil" x="-3%" y="-3%" width="106%" height="106%">
          <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" seed="6" result="noise"/>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.4" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
        <filter id="cover-speckle"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3"/><feColorMatrix type="saturate" values="0"/></filter>
        <clipPath id="cover-sheet-clip"><path d="M16 10 L334 9 L335 430 L15 431Z"/></clipPath>
      </defs>
      <path d="M16 10 L334 9 L335 430 L15 431Z" fill="url(#cover-paper)" stroke="#bcb7ac" strokeWidth=".7" filter="url(#cover-shadow)"/>
      <g clipPath="url(#cover-sheet-clip)" opacity=".09" style={{mixBlendMode: 'multiply'}}>
        <rect x="15" y="9" width="320" height="422" filter="url(#cover-speckle)"/>
      </g>
      <g filter="url(#cover-pencil)">
        <image href={assetUrl('/art/lily-bouquet.webp')} x="27" y="20" width="90" height="145" preserveAspectRatio="xMidYMid meet" transform="rotate(12 72 85)"/>
        <path d="M179 115 Q174 124 174 137 L170 277 Q175 281 182 277 L186 139 Q185 124 179 115Z" fill="url(#wax-pink)"/>
        <path d="M180 116 Q177 111 180 106" fill="none" stroke="#b6a29c" strokeWidth="1.3" strokeLinecap="round"/>
        <path d="M156 169 L164 169 L163 279 L155 279Z" fill="#e4d3a4" stroke="#c5b284" strokeWidth=".8"/>
        <path d="M155 169 Q148 161 155 154 Q162 149 167 157 Q171 164 164 171Z" fill="#873c35"/>
        <path d="M160 175 L159 270" stroke="#f7eac4" strokeWidth="1.3"/>
        <g fill="url(#ribbon-cream)" stroke="#cfc3b2" strokeWidth=".8">
          <path d="M172 216 Q146 183 131 193 Q127 205 143 214 Q155 222 173 222Z"/>
          <path d="M177 216 Q203 184 218 193 Q222 204 204 215 Q193 221 178 222Z"/>
          <path d="M170 220 Q147 230 111 250 Q139 246 160 236 L176 225Z"/>
          <path d="M179 220 Q211 230 243 244 Q213 245 194 235 L175 225Z"/>
          <path d="M167 214 Q173 210 181 214 L183 226 Q175 231 167 225Z"/>
        </g>
        <path d="M137 198 Q151 211 168 217 M211 198 Q196 211 182 217 M174 215 L175 225" fill="none" stroke="#b9aa96" strokeWidth=".8" opacity=".75"/>
        <text className="cover-wish-script" x="175" y="359" textAnchor="middle" fill="#3f3b35" fontSize="29">Make a Wish</text>
      </g>
    </svg>
  </>
}
