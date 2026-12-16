// Versión sin Base44: la app funciona sin servidor ni inicio de sesión.
// Los datos se guardan en este dispositivo (localStorage).
const sinServidor = () => Promise.reject(new Error('Esta versión funciona sin cuentas de usuario.'));

export const base44 = {
  auth: {
    me: sinServidor,
    isAuthenticated: () => Promise.resolve(false),
    logout: () => {},
    redirectToLogin: () => {},
    setToken: () => {},
    loginViaEmailPassword: sinServidor,
    loginWithProvider: sinServidor,
    register: sinServidor,
    verifyOtp: sinServidor,
    resendOtp: sinServidor,
    resetPasswordRequest: sinServidor,
    resetPassword: sinServidor,
  },
  mcp: { getConsentInfo: sinServidor, respondToConsent: sinServidor },
};

export default base44;
