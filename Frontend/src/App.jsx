import { MotionConfig } from 'framer-motion'
import { BrowserRouter } from 'react-router-dom'
import ToastStack from './components/common/ToastStack'
import { AppProvider } from './context/AppContext'
import AppRoutes from './routes/AppRoutes'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AppProvider>
          <AppRoutes />
          <ToastStack />
        </AppProvider>
      </BrowserRouter>
    </MotionConfig>
  )
}
