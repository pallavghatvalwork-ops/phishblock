import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import EmailAnalyzer from './pages/EmailAnalyzer';
import URLScanner from './pages/URLScanner';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <Navbar />
          <main style={{ flex: 1 }}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/email-analyzer" element={<EmailAnalyzer />} />
              <Route path="/url-scanner" element={<URLScanner />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Routes>
          </main>
          <footer style={{
            textAlign: 'center', padding: '24px',
            borderTop: '1px solid rgba(255,255,255,0.05)',
            color: '#a0aec0', fontSize: '0.8rem',
          }}>
            <p>🛡️ PhishBlock — AI Cybersecurity Protection Platform © 2024</p>
            <p style={{ marginTop: 4, fontSize: '0.75rem' }}>
              Digital Privacy & Data Protection
            </p>
          </footer>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
