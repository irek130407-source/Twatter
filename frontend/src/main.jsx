import { createRoot } from 'react-dom/client'
import './index.scss'
import { RouterProvider } from 'react-router'
import router from './app/router/router'
import { ThemeProvider } from './app/providers/ThemeProvider'
import ThemeToggle from './shared/ui/ThemeToggle/ThemeToggle'

createRoot(document.getElementById('root')).render(
    <ThemeProvider>
        <RouterProvider router={router} />
        <ThemeToggle />
    </ThemeProvider>
)
