import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const items = [
  { to: '/', label: 'Punto de Venta' },
  { to: '/inventario', label: 'Inventario' },
  { to: '/reportes', label: 'Reportes' },
];

// Barra superior: siempre visible (para poder cerrar sesión desde cualquier
// tamaño de pantalla). Los enlaces de navegación solo se muestran en
// escritorio/tablet (md+); en móvil esa función la cubre BottomNav.
export default function TopNav() {
  const { usuario, logout } = useAuth();

  return (
    <header className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 md:px-6">
      <h1 className="text-lg font-bold text-brand-700">Novatextil</h1>

      <nav className="hidden gap-6 md:flex">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `text-sm font-medium ${isActive ? 'text-brand-600' : 'text-gray-600 hover:text-brand-500'}`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center gap-3">
        {usuario && <span className="hidden text-sm text-gray-500 sm:inline">{usuario.nombre}</span>}
        <button onClick={logout} className="text-sm font-medium text-gray-500 hover:text-red-600">
          Salir
        </button>
      </div>
    </header>
  );
}
