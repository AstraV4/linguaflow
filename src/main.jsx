import React from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import App from './App.jsx'
import { AppProvider } from './lib/store.jsx'
import './index.css'
import { startAnalytics } from './lib/analytics.js'
import { isAppMode } from './lib/flo.js'

createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user">
    <AppProvider><App /></AppProvider>
  </MotionConfig>
)
startAnalytics({ app: isAppMode() })
