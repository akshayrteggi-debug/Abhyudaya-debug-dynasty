import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, LayoutDashboard, ShieldCheck, PlusCircle } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isCitizen, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const closeMenu = () => setMobileOpen(false);

  const handleLogout = async () => {
    await logout();
    closeMenu();
    navigate('/');
  };

  const navClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Logo showTagline />

        <nav className="nav-links" aria-label="Primary Navigation">
          <NavLink to="/" end className={navClass}>
            Home
          </NavLink>
          <NavLink to="/about" className={navClass}>
            About
          </NavLink>
          <NavLink to="/explore" className={navClass}>
            Explore Issues
          </NavLink>
          <NavLink to="/report" className={navClass}>
            Report Issue
          </NavLink>
          <NavLink to="/track" className={navClass}>
            Track Complaint
          </NavLink>
        </nav>

        <div className="nav-actions">
          {!user && (
            <>
              <Link to="/citizen/login" className="btn btn-outline btn-sm">
                Citizen Login
              </Link>
              <Link to="/admin/login" className="btn btn-navy btn-sm">
                <ShieldCheck size={15} />
                Admin Login
              </Link>
            </>
          )}

          {isCitizen && (
            <>
              <Link to="/report" className="btn btn-primary btn-sm">
                <PlusCircle size={15} />
                Report Issue
              </Link>
              <Link to="/citizen/dashboard" className="btn btn-outline btn-sm">
                <LayoutDashboard size={15} />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-danger-outline btn-sm"
              >
                <LogOut size={15} />
                Logout
              </button>
            </>
          )}

          {isAdmin && (
            <>
              <Link to="/admin/dashboard" className="btn btn-navy btn-sm">
                <ShieldCheck size={15} />
                Admin Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-danger-outline btn-sm"
              >
                <LogOut size={15} />
                Logout
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div className={`mobile-drawer${mobileOpen ? ' open' : ''}`}>
        <NavLink to="/" end className={navClass} onClick={closeMenu}>
          Home
        </NavLink>
        <NavLink to="/about" className={navClass} onClick={closeMenu}>
          About
        </NavLink>
        <NavLink to="/explore" className={navClass} onClick={closeMenu}>
          Explore Issues
        </NavLink>
        <NavLink to="/report" className={navClass} onClick={closeMenu}>
          Report Issue
        </NavLink>
        <NavLink to="/track" className={navClass} onClick={closeMenu}>
          Track Complaint
        </NavLink>

        <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '6px 0' }} />

        {!user && (
          <>
            <Link
              to="/citizen/login"
              className="btn btn-outline"
              onClick={closeMenu}
            >
              Citizen Login
            </Link>
            <Link
              to="/admin/login"
              className="btn btn-navy"
              onClick={closeMenu}
            >
              <ShieldCheck size={16} />
              Admin Login
            </Link>
          </>
        )}

        {isCitizen && (
          <>
            <Link
              to="/citizen/dashboard"
              className="btn btn-primary"
              onClick={closeMenu}
            >
              <LayoutDashboard size={16} />
              Citizen Dashboard
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-danger-outline"
            >
              <LogOut size={16} />
              Logout
            </button>
          </>
        )}

        {isAdmin && (
          <>
            <Link
              to="/admin/dashboard"
              className="btn btn-navy"
              onClick={closeMenu}
            >
              <ShieldCheck size={16} />
              Admin Dashboard
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-danger-outline"
            >
              <LogOut size={16} />
              Logout
            </button>
          </>
        )}
      </div>
    </header>
  );
}
