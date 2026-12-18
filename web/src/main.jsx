import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { ThemeProvider } from './components/theme-provider'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Light/dark mode for every page, the login page included */}
    <ThemeProvider>
      {/* Needed once at the root by the sidebar's tooltips (shown when it is collapsed) */}
      <TooltipProvider>
        <App />
      </TooltipProvider>
      {/* Pop-up messages ("Product added"), top-centre where the eye already is; closable */}
      <Toaster richColors closeButton position="top-center" duration={6000} />
    </ThemeProvider>
  </StrictMode>,
)
