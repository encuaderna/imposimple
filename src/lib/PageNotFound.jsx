import { Navigate } from 'react-router-dom';

// Cualquier dirección desconocida vuelve al inicio.
export default function PageNotFound() {
  return <Navigate to="/" replace />;
}
