import { NavLink, Outlet } from 'react-router-dom';
import { cn } from '@/lib/utils';

const adminNavItems = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/questions', label: 'Questions' },
  { to: '/admin/companies', label: 'Companies' },
];

export function AdminLayout() {
  return (
    <div className="space-y-6">
      <div className="flex gap-1 border-b">
        {adminNavItems.map(({ to, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'border-b-2 px-4 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )
            }
          >
            {label}
          </NavLink>
        ))}
      </div>
      <Outlet />
    </div>
  );
}

export default AdminLayout;
