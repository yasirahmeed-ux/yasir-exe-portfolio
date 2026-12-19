import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import '@/styles/index.css'
import App from '@/App'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* reducedMotion="user": every Framer Motion animation (hero entrance,
        loader exit, mobile menu) drops transform/layout motion when the OS
        "reduce motion" setting is on; opacity fades are kept. */}
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
)
