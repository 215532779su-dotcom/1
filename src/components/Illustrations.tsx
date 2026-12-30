import { Spark } from './SpaceArt'

export function Cake({ flame = 0, out = false }: { flame?: number; out?: boolean }) {
  return <svg viewBox="0 0 440 340" className="cake-art" role="img" aria-label="浅蓝紫色奶油生日蛋糕和数字蜡烛 24">
    <defs>
      <linearGradient id="cakeSide" x2="0" y2="1"><stop stopColor="#d6ccf5"/><stop offset="1" stopColor="#939bdb"/></linearGradient>
      <linearGradient id="icing" x2="0" y2="1"><stop stopColor="#fffdf3"/><stop offset="1" stopColor="#e1e9ff"/></linearGradient>
      <radialGradient id="fireGlow"><stop stopColor="#ffe5a0" stopOpacity=".9"/><stop offset="1" stopColor="#ffe5a0" stopOpacity="0"/></radialGradient>
    </defs>
    <ellipse cx="220" cy="307" rx="178" ry="22" fill="#7b81bb" opacity=".23"/>
    <ellipse cx="220" cy="297" rx="173" ry="24" fill="#e8ebff" stroke="#f9f5ff" strokeWidth="3"/>
    <path d="M68 201 L68 273 C68 305 372 305 372 273 L372 201Z" fill="url(#cakeSide)" stroke="#a8a5dc"/>
    <path d="M68 245 C85 275 355 275 372 245 L372 255 C351 285 89 285 68 255Z" fill="#f0e2f6" opacity=".8"/>
    <ellipse cx="220" cy="202" rx="152" ry="35" fill="url(#icing)" stroke="#f9f4ff" strokeWidth="2"/>
    <path d="M68 202 Q91 224 112 221 Q120 249 135 230 Q156 240 171 237 Q187 263 202 242 Q231 247 244 239 Q263 258 277 235 Q305 231 316 222 Q331 243 343 218 Q362 216 372 202 Q338 233 220 236 Q101 231 68 202" fill="url(#icing)"/>
    <path d="M114 134 L114 193 C114 219 326 219 326 193 L326 134Z" fill="url(#cakeSide)" stroke="#aaa9df"/>
    <path d="M114 170 C137 195 303 195 326 170 L326 179 C306 204 134 204 114 179Z" fill="#f8e8ef"/>
    <ellipse cx="220" cy="134" rx="106" ry="24" fill="url(#icing)" stroke="#fff9f3" strokeWidth="2"/>
    <path d="M114 134 Q128 152 143 151 Q153 173 165 155 Q184 161 197 158 Q210 178 224 159 Q244 161 260 155 Q274 174 285 153 Q309 149 326 134 Q295 157 220 158 Q148 154 114 134" fill="url(#icing)"/>
    {Array.from({ length: 17 }, (_, i) => {
      const x = 80 + i * 17.5, y = 285 + 12 * Math.sin(i / 16 * Math.PI)
      return <g key={i}><path d={`M${x-8} ${y} q-2 -7 5 -8 q4 -9 8 -1 q9 1 7 8 q-9 7 -20 1`} fill="#f6efff" stroke="#d4c9ef" strokeWidth=".8"/></g>
    })}
    {Array.from({ length: 13 }, (_, i) => {
      const x = 124 + i * 16, y = 132 + 17 * Math.sin(i / 12 * Math.PI)
      return <path key={i} d={`M${x-7} ${y} q-2 -6 5 -7 q3 -8 7 -1 q8 2 6 7 q-9 5 -18 1`} fill="#fff9ee" stroke="#ded7ed" strokeWidth=".8"/>
    })}
    {Array.from({length: 23}, (_, i) => <circle key={i} cx={84 + (i * 47 % 270)} cy={245 + (i * 13 % 31)} r={1.8 + i % 2} fill={['#fff3c6','#f8d5e5','#eef3ff'][i % 3]}/>)}
    <Spark x={106} y={252} size={.8}/><Spark x={307} y={263} size={.8}/><Spark x={223} y={270} size={.7}/>
    <g className="candle-numbers" fill="url(#icing)" stroke="#9b91d2" strokeWidth="2" strokeLinejoin="round">
      <path d="M172 105 Q170 88 185 84 Q203 80 208 95 Q215 108 195 120 L208 120 L208 133 L170 133 L170 120 Q194 101 193 98 Q189 91 185 102Z"/>
      <path d="M236 85 L253 85 L253 111 L262 111 L262 123 L253 123 L253 136 L239 136 L239 123 L216 123 L216 111Z M239 98 L229 111 L239 111Z" fillRule="evenodd"/>
    </g>
    {[190, 245].map((x) => <g key={x}>
      <path d={`M${x} 85 v-7`} stroke="#77698c" strokeWidth="2"/>
      {!out && <g className="flame" style={{ transform: `rotate(${Math.min(65, flame * 65)}deg) scale(${1 - flame * .55})`, transformOrigin: `${x}px 78px` }}>
        <circle cx={x} cy="65" r="27" fill="url(#fireGlow)"/>
        <path d={`M${x} 78 Q${x-15} 72 ${x+1} 51 Q${x+1} 62 ${x+8} 68 Q${x+11} 77 ${x} 78Z`} fill="#ffd477"/>
        <path d={`M${x} 76 Q${x-5} 72 ${x+1} 64 Q${x+6} 73 ${x} 76Z`} fill="#fff6d0"/>
      </g>}
      {out && <path className="smoke" d={`M${x} 78 q-12 -10 0 -19 t0 -19`} stroke="#f4edff" strokeWidth="3" fill="none" strokeLinecap="round"/>}
    </g>)}
  </svg>
}

export function EnvelopeArt({ open }: { open: boolean }) {
  return <svg viewBox="0 0 360 240" className={`envelope-art ${open ? 'opened' : ''}`} aria-hidden="true">
    <defs><linearGradient id="env" x2="1" y2="1"><stop stopColor="#fffdf7"/><stop offset=".5" stopColor="#e1e8ff"/><stop offset="1" stopColor="#b4b6eb"/></linearGradient></defs>
    <rect x="29" y="62" width="302" height="155" rx="12" fill="#a8a8db"/>
    <path d="M29 74 L180 157 L331 74 L331 205 Q331 217 318 217 L42 217 Q29 217 29 205Z" fill="url(#env)"/>
    <path d="M31 211 L146 133 Q180 110 214 133 L329 211" fill="#e7e9ff" stroke="#c5c4ea"/>
    <path className="envelope-flap" d="M29 73 Q29 62 42 62 L318 62 Q331 62 331 73 L190 159 Q180 166 170 159Z" fill="url(#env)" stroke="#c6c5ec"/>
    {!open && <g><circle cx="180" cy="151" r="19" fill="#b3a1d7" stroke="#e5d3f3" strokeWidth="3"/><Spark x={180} y={151} size={1.15}/></g>}
    <Spark x={55} y={91} size={.6}/><Spark x={298} y={187} size={.7}/>
  </svg>
}

export function GrowingTree({ ready, transformed, onApple }: { ready: boolean; transformed: boolean; onApple: () => void }) {
  const branches = [
    'M190 275 Q179 222 190 170 Q195 143 187 112',
    'M189 225 Q156 205 137 167 Q124 145 106 139',
    'M185 204 Q218 180 241 143 Q251 125 270 116',
    'M151 192 Q144 158 151 136 M137 168 Q112 170 89 153',
    'M210 181 Q209 153 216 128 M239 146 Q270 146 288 132',
    'M188 154 Q169 135 163 110 M189 137 Q205 113 204 95',
  ]
  const leaves = [[100,138],[85,151],[114,155],[133,145],[150,127],[162,105],[180,117],[202,92],[220,120],[245,130],[268,112],[289,129],[273,149],[231,151],[158,153],[122,172]]
  return <svg viewBox="0 0 380 320" className="tree-art" aria-label="手绘星光树与苹果" role="group">
    <defs>
      <radialGradient id="apple" cx=".28" cy=".22"><stop stopColor="#ffb3a5"/><stop offset=".4" stopColor="#f45c67"/><stop offset="1" stopColor="#c83153"/></radialGradient>
      <linearGradient id="leaf" x2="1" y2="1"><stop stopColor="#e8f1b8"/><stop offset="1" stopColor="#8dbab0"/></linearGradient>
    </defs>
    <ellipse cx="190" cy="291" rx="123" ry="13" fill="#9da9d6" opacity=".24"/>
    <g fill="none" stroke="#a68bb0" strokeLinecap="round" strokeLinejoin="round">
      {branches.map((d, i) => <path key={d} d={d} strokeWidth={[9,5,5,3,3,3][i]} pathLength="1" className="draw-branch" style={{animationDelay: `${i * .36}s`}}/>)}
      <path d="M190 258 Q187 281 165 288 M190 265 Q199 286 215 288" strokeWidth="5" className="draw-branch" pathLength="1"/>
    </g>
    {leaves.map(([x,y], i) => <g key={i} className="tree-leaf" style={{animationDelay: `${1.8 + i * .09}s`, transformOrigin: `${x}px ${y}px`}}>
      <ellipse cx={x} cy={y} rx="15" ry="8" transform={`rotate(${i % 2 ? -32 : 28} ${x} ${y})`} fill="url(#leaf)" stroke="#a6b8b5" strokeWidth=".7"/>
      <path d={`M${x-9} ${y+2} l18 -4`} stroke="#e8f1d3" strokeWidth="1"/>
    </g>)}
    <Spark x={74} y={119} size={.7}/><Spark x={240} y={89} size={.7}/><Spark x={302} y={157} size={.8}/>
    <g className={`apple-drop ${ready ? 'apple-ready' : ''} ${transformed ? 'apple-vanish' : ''}`} role={transformed ? undefined : 'button'} tabIndex={ready && !transformed ? 0 : -1} aria-hidden={transformed || undefined} aria-label="点击苹果，看看它藏着什么" onClick={ready && !transformed ? onApple : undefined} onKeyDown={e => { if (ready && !transformed && (e.key === 'Enter' || e.key === ' ')) {e.preventDefault(); onApple()} }}>
      <g transform="translate(241 267)">
        <path d="M0 -10 Q-3 -18 2 -23" stroke="#937087" strokeWidth="3" fill="none"/>
        <path d="M1 -18 Q11 -29 18 -23 Q12 -14 1 -18" fill="#96bba4"/>
        <path d="M0 -11 C-22 -25 -27 1 -15 14 Q-8 24 0 18 Q9 24 17 12 C30 -10 15 -23 0 -11Z" fill="url(#apple)" stroke="#c94e64"/>
        <ellipse cx="-10" cy="-6" rx="4" ry="7" fill="#ffd0b6" opacity=".7" transform="rotate(30 -10 -6)"/>
      </g>
    </g>
    {transformed && <g transform="translate(241 264)"><g className="hat-appear">
      <path d="M-25 -1 L-23 15 Q0 28 23 15 L25 -1Z" fill="#595785" stroke="#45446e"/>
      <path d="M-38 -7 L0 -23 L38 -7 L0 9Z" fill="#7772a9" stroke="#504d83" strokeWidth="2"/>
      <path d="M0 -7 L31 -7 L31 14" stroke="#f5d38d" strokeWidth="2" fill="none"/><path d="M31 12 l-4 10 h8Z" fill="#eac47e"/>
    </g></g>}
  </svg>
}

export function MemoryIllustration({ index }: { index: number }) {
  const palettes = [['#356d9f','#efc2d5'],['#285387','#f4d997'],['#416da3','#c5b3e8'],['#347994','#a9dfe5']]
  const [a,b] = palettes[index % 4]
  return <svg viewBox="0 0 160 120" aria-hidden="true" className="memory-art">
    <rect width="160" height="120" rx="4" fill={a}/>
    <g filter="url(#pencil-texture)">
      <g transform={`translate(${index % 2 ? 98 : 67} 58) rotate(-18)`}>
        <ellipse rx="39" ry="9" fill="none" stroke="#f2d5a8" strokeWidth="3"/>
        <circle r="25" fill={b} stroke="#ffe4bc" strokeWidth="1.5"/>
        <path d="M-23 -8 Q0 -14 23 -8 M-24 0 Q0 -6 24 0 M-20 11 Q0 5 20 11" fill="none" stroke="#fff0ce" strokeWidth="2" opacity=".65"/>
        <path d="M-39 0 A39 9 0 0 0 39 0" fill="none" stroke="#f2d5a8" strokeWidth="3"/>
      </g>
      {[ [20,20],[119,19],[139,83],[27,92],[83,12] ].map(([x,y], i) =>
        <path key={x} d={`M${x} ${y-6} l2 4 5 1 -4 3 1 5 -4 -3 -4 3 1 -5 -4 -3 5 -1Z`} fill={i % 2 ? '#c2e7ee' : '#ffe4a8'}/>)}
    </g>
  </svg>
}
