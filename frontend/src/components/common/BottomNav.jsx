import { NavLink } from 'react-router-dom';

const items = [
  { to: '/', label: 'POS', icon: '🧾' },
  { to: '/inventario', label: 'Inventario', icon: '🧵' },
  { to: '/reportes', label: 'Reportes', icon: '📄' },
];

// Navegación inferior fija: patrón mobile-first, siempre alcanzable con el pulgar.
// En pantallas md+ se muestra como barra superior (ver App.jsx).
export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 flex border-t border-gray-200 bg-white md:hidden">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) =>
            `flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-medium ${
              isActive ? 'text-brand-600' : 'text-gray-500'
            }`
          }
        >
          <span className="text-xl">{item.icon}</span>
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
