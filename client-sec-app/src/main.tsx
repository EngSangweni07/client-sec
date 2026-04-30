import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { initSecurityMonitoring } from './utils/monitor'
import { freezePrototype } from './utils/protectPrototype'

freezePrototype()
initSecurityMonitoring()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
