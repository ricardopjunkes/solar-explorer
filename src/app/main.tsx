import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/inter/latin-400.css'
import '@fontsource/space-grotesk/latin-500.css'
import './styles.css'
import { App } from './App'

const root = document.getElementById('root')
if (!root) throw new Error('Elemento raiz ausente.')
createRoot(root).render(<StrictMode><App /></StrictMode>)
