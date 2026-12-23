import React from 'react';
import { BrowserRouter } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import { CookieProvider } from './context/CookieContext';
import { AppRoutes } from './routes/AppRoutes';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CookieProvider>
          <AppRoutes />
        </CookieProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;