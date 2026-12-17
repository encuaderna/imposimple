import { Toaster } from 'sonner'
import { HashRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import ScrollToTop from './components/ScrollToTop';
import Home from '@/pages/Home';

function App() {
  const oscuro = document.documentElement.classList.contains('dark');
  return (
    <>
      <Router>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </Router>
      {/* Avisos breves; se leen en voz alta con lectores de pantalla */}
      <Toaster position="bottom-center" theme={oscuro ? 'dark' : 'light'} toastOptions={{ style: { fontSize: '1rem', fontFamily: 'var(--font-sans)' } }} />
    </>
  )
}

export default App
