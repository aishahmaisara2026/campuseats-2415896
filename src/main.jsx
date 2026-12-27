import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {registerSW} from './registerSW.js'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Register the service worker (only runs in the production build)
registerSW()
