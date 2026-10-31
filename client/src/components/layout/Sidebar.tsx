import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  Search,
  Bell,
  User,
  Settings,
  LogOut,
  Moon,
  Sun,
} from 'lucide-react';
import TwitterIcon from '../common/TwitterIcon';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import Avatar from '../common/Avatar';

const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const navItems = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/explore', icon: Search, label: 'Explore' },
    { to: '/notifications', icon: Bell, label: 'Notifications' },
    { to: `/profile/${user?.username}`, icon: User, label: 'Profile' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <nav className="sticky top-0 h-screen flex flex-col justify-between py-4 px-3">
      <div>
        {/* Logo */}
        <div className="p-3 mb-4">
          <div className="w-8 h-8 flex items-center justify-center">
            <TwitterIcon className="w-8 h-8 text-sky-500 fill-sky-500" />
          </div>
        </div>

        {/* Nav Links */}
        <ul className="space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-4 p-3 rounded-full text-xl font-normal transition-colors hover:bg-slate-800 ${
                    isActive ? 'font-bold text-slate-100' : 'text-slate-300'
                  }`
                }
              >
                <Icon className="w-6 h-6" />
                <span className="hidden xl:block">{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Post button */}
        <button
          onClick={() => navigate('/')}
          className="mt-4 w-full bg-sky-500 hover:bg-sky-400 text-white font-bold py-3 px-6 rounded-full transition-colors hidden xl:block"
        >
          Post
        </button>
        <button
          onClick={() => navigate('/')}
          className="mt-4 w-12 h-12 bg-sky-500 hover:bg-sky-400 text-white font-bold rounded-full flex items-center justify-center xl:hidden mx-auto transition-colors"
        >
          +
        </button>
      </div>

      {/* User info + Logout */}
      {user && (
        <div className="mt-auto">
          <div className="flex items-center justify-between p-3 rounded-full hover:bg-slate-800 cursor-pointer transition-colors">
            <NavLink to={`/profile/${user.username}`} className="flex items-center gap-3 min-w-0">
              <Avatar src={user.avatar} name={user.name} size="sm" />
              <div className="hidden xl:block min-w-0">
                <p className="text-slate-100 font-semibold text-sm truncate">{user.name}</p>
                <p className="text-slate-500 text-xs truncate">@{user.username}</p>
              </div>
            </NavLink>
            <button
              onClick={logout}
              className="text-slate-500 hover:text-red-400 p-1 rounded-full transition-colors hidden xl:block"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={toggleTheme}
            className="mt-2 flex items-center gap-3 p-3 rounded-full text-slate-500 hover:text-slate-100 hover:bg-slate-800 transition-colors w-full"
            title="Toggle theme"
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            <span className="hidden xl:block text-sm">{isDark ? 'Light mode' : 'Dark mode'}</span>
          </button>
        </div>
      )}
    </nav>
  );
};

export default Sidebar;
