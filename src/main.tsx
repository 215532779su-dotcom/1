import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/main.css'
import './styles/paper.css'
import './styles/cosmic.css'
import './styles/immersive.css'
import './styles/handwritten.css'
import './styles/collage.css'
import './styles/refinements.css'

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>)
