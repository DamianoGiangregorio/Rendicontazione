// frontend/src/pages/LoginPage.jsx
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function LoginPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && isAuthenticated) navigate('/dashboard');
  }, [isAuthenticated, isLoading, navigate]);

  const urlParams = new URLSearchParams(window.location.search);
  const error = urlParams.get('error');

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="card w-full max-w-sm p-8 text-center">
        <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-lg mx-auto mb-4">
          RC
        </div>
        <h1 className="text-lg font-medium text-gray-100 mb-1">Rendicontazione Corsi</h1>
        <p className="text-sm text-gray-400 mb-8">
          Gestisci corsi, ore, fatture e Google Calendar in un unico posto.
        </p>

        {error && (
          <div className="mb-4 text-xs text-red-400 bg-red-950/40 border border-red-900 rounded-lg px-3 py-2">
            Autenticazione fallita. Riprova.
          </div>
        )}

        <a
          href="/auth/google"
          className="flex items-center justify-center gap-3 w-full px-4 py-3 rounded-xl border border-gray-700 bg-gray-800 text-sm text-gray-200 hover:bg-gray-700 transition-colors"
        >
          {/* Google icon SVG inline */}
          <svg width="18" height="18" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.9 0 6.6 1.7 8.1 3.1l6-5.8C34.6 3.5 29.8 1 24 1 14.7 1 6.7 6.7 3.1 14.8l7 5.4C11.9 13.9 17.5 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.6 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h12.7c-.6 2.9-2.3 5.3-4.8 6.9l7.4 5.7c4.3-4 6.8-9.9 6.8-17.1z"/>
            <path fill="#FBBC05" d="M10.2 28.5A14.7 14.7 0 0 1 9.5 24c0-1.6.3-3.1.7-4.5l-7-5.4A23.9 23.9 0 0 0 0 24c0 3.8.9 7.4 2.5 10.6l7.7-6.1z"/>
            <path fill="#34A853" d="M24 47c5.8 0 10.6-1.9 14.2-5.2l-7.4-5.7c-2 1.3-4.5 2.1-6.8 2.1-6.5 0-12-4.4-14-10.3l-7.7 6.1C6.7 41.3 14.7 47 24 47z"/>
          </svg>
          Accedi con Google
        </a>

        <p className="mt-6 text-xs text-gray-600">
          L'accesso con Google è necessario per la sincronizzazione con Google Calendar.
        </p>
      </div>
    </div>
  );
}
