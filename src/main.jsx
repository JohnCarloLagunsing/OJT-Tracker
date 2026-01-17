import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { getGoogleRedirectResultSecure } from './firebase/secure-firebase'

// Finalize any pending Google redirect sign-in before rendering
getGoogleRedirectResultSecure().catch(() => {/* handled in logger */});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
