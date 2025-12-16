import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AppProvider } from './contexts/AppContext'

// Prevent scroll wheel from changing number input values
// This is a common UX issue where scrolling the page accidentally changes focused number fields
document.addEventListener('wheel', (e) => {
  if (e.target.type === 'number') {
    e.target.blur()
  }
}, { passive: true })

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </StrictMode>,
)
