import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getNavigationForRole } from '../../config/navigation';
import { ROLE_LABELS, ROLE_COLORS } from '../../config/roles';
import { getActiveAlerts } from '../../data/mockAlerts';
import { mockCompliance } from '../../data/mockCompliance';
import { getInitials } from '../../utils/formatters';
import { useState, useRef, useEffect } from 'react';
import {
  Shield, Bell, Search, LogOut, User, ChevronDown, Menu, X,
  LayoutDashboard, Pickaxe, ChevronRight,
} from 'lucide-react';

// Navigation groups for dropdown menus
const NAV_GROUPS = {
  OVERVIEW: { label: 'Dashboard', single: true, path: '/dashboard' },
  MINES: { label: 'Mines', single: true, path: '/mines' },
  GOVERNANCE: { label: 'Governance', single: false },
  MONITORING: { label: 'Monitoring', single: false },
  INTELLIGENCE: { label: 'Intelligence', single: false },
  ADMIN: { label: 'Administration', single: false },
};

export default function GovHeader() {
  const { user, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const navItems = getNavigationForRole(role);
  const activeAlerts = getActiveAlerts();
  const upcomingDeadlines = [...mockCompliance]
    .filter(c => c.status === 'pending')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 3);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);

  // Close user menu on outside click
  useEffect(() => {
    function handleClick(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  // Group navigation items by section
  const groupedNav = {};
  navItems.forEach(item => {
    const section = item.section || 'OTHER';
    if (!groupedNav[section]) groupedNav[section] = [];
    groupedNav[section].push(item);
  });

  // Build nav structure
  const navStructure = [];

  // Dashboard (direct link)
  if (groupedNav.OVERVIEW) {
    const dashItem = groupedNav.OVERVIEW.find(i => i.id === 'dashboard');
    if (dashItem) {
      navStructure.push({ type: 'link', item: dashItem });
    }
    const minesItem = groupedNav.OVERVIEW.find(i => i.id === 'mines');
    if (minesItem) {
      navStructure.push({ type: 'link', item: minesItem });
    }
  }

  // Dropdown groups
  ['GOVERNANCE', 'MONITORING', 'INTELLIGENCE', 'ADMIN'].forEach(section => {
    if (groupedNav[section] && groupedNav[section].length > 0) {
      navStructure.push({
        type: 'dropdown',
        label: NAV_GROUPS[section]?.label || section,
        items: groupedNav[section],
        key: section,
      });
    }
  });

  const isDropdownActive = (items) => {
    return items.some(item =>
      item.path === location.pathname ||
      (item.path !== '/dashboard' && location.pathname.startsWith(item.path))
    );
  };

  const criticalAlerts = activeAlerts.filter(a => a.severity === 'critical');
  const highAlerts = activeAlerts.filter(a => a.severity === 'high');

  return (
    <>
      {/* ── Tricolor Bar ── */}
      <div className="gov-tricolor-bar" />

      {/* ── Brand Header ── */}
      <div className="gov-brand-bar">
        <div className="gov-brand-inner">
          <div className="gov-brand-left">
            <div className="gov-brand-emblem">
              <Shield style={{ width: 22, height: 22, color: 'white', strokeWidth: 2.5 }} />
            </div>
            <div className="gov-brand-text">
              <h1>MineGuard <span className="accent">AI</span></h1>
              <p>Ministry of Coal — Directorate General of Mines Safety</p>
            </div>
          </div>

          <div className="gov-brand-right">
            <div className="gov-brand-live-badge">
              <span className="gov-brand-live-dot" />
              CMR-2017 Live
            </div>

            {/* Notification Bell */}
            <button
              onClick={() => navigate('/alerts')}
              style={{
                position: 'relative',
                padding: 8,
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 8,
                color: 'white',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              title="Active Alerts"
            >
              <Bell style={{ width: 16, height: 16 }} />
              {activeAlerts.length > 0 && (
                <span style={{
                  position: 'absolute', top: 2, right: 2,
                  width: 16, height: 16,
                  background: '#C62828', color: 'white',
                  fontSize: 9, fontWeight: 700,
                  borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {activeAlerts.length > 9 ? '9+' : activeAlerts.length}
                </span>
              )}
            </button>

            {/* User Profile */}
            <div style={{ position: 'relative' }} ref={userMenuRef}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '4px 8px', borderRadius: 8,
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: 'white', cursor: 'pointer',
                }}
              >
                <div style={{
                  width: 30, height: 30, borderRadius: 8,
                  background: `linear-gradient(135deg, ${ROLE_COLORS[role]}, ${ROLE_COLORS[role]}CC)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 700, color: 'white',
                }}>
                  {getInitials(user?.fullName)}
                </div>
                <div style={{ textAlign: 'left', display: 'none' }} className="sm:block">
                  <p style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.2 }}>{user?.fullName}</p>
                  <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)' }}>
                    {ROLE_LABELS[role]}
                  </p>
                </div>
                <ChevronDown style={{ width: 12, height: 12, opacity: 0.5 }} />
              </button>

              {showUserMenu && (
                <div style={{
                  position: 'absolute', right: 0, top: '100%', marginTop: 8,
                  width: 240, background: 'white',
                  border: '1px solid #e0e0e0', borderRadius: 10,
                  boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                  zIndex: 200, padding: '6px 0',
                }} className="animate-fade-in">
                  <div style={{ padding: '12px 16px', borderBottom: '1px solid #eee' }}>
                    <p style={{ fontSize: 13, fontWeight: 600, color: '#1a1a2e' }}>{user?.fullName}</p>
                    <p style={{ fontSize: 11, color: '#90a4ae', marginTop: 2 }}>{user?.email}</p>
                    <span style={{
                      display: 'inline-block', marginTop: 6,
                      fontSize: 10, fontWeight: 600,
                      padding: '2px 8px', borderRadius: 4,
                      background: '#E3F2FD', color: '#0d47a1',
                    }}>
                      {user?.designation || ROLE_LABELS[role]}
                    </span>
                  </div>
                  <button
                    onClick={() => { setShowUserMenu(false); }}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                      padding: '10px 16px', border: 'none', background: 'none',
                      fontSize: 13, color: '#546e7a', cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                    onMouseEnter={e => e.target.style.background = '#f5f5f5'}
                    onMouseLeave={e => e.target.style.background = 'none'}
                  >
                    <User style={{ width: 14, height: 14 }} />
                    Officer Profile
                  </button>
                  <div style={{ height: 1, background: '#eee', margin: '4px 0' }} />
                  <button
                    onClick={logout}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                      padding: '10px 16px', border: 'none', background: 'none',
                      fontSize: 13, fontWeight: 600, color: '#C62828', cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                    onMouseEnter={e => e.target.style.background = '#FFEBEE'}
                    onMouseLeave={e => e.target.style.background = 'none'}
                  >
                    <LogOut style={{ width: 14, height: 14 }} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Main Navigation Bar ── */}
      <nav className="gov-nav-bar">
        <div className="gov-nav-inner">
          <div className={`gov-nav-items ${mobileOpen ? 'mobile-open' : ''}`}>
            {navStructure.map((entry, idx) => {
              if (entry.type === 'link') {
                const item = entry.item;
                const Icon = item.icon;
                const isActive = item.path === '/dashboard'
                  ? location.pathname === '/dashboard'
                  : location.pathname.startsWith(item.path);
                return (
                  <div className="gov-nav-item" key={item.id}>
                    <NavLink
                      to={item.path}
                      className={`gov-nav-link ${isActive ? 'active' : ''}`}
                    >
                      <Icon />
                      {item.label}
                    </NavLink>
                  </div>
                );
              }

              if (entry.type === 'dropdown') {
                const isActive = isDropdownActive(entry.items);
                const isOpen = openDropdown === entry.key;
                return (
                  <div
                    className={`gov-nav-item ${isOpen ? 'open' : ''}`}
                    key={entry.key}
                    onMouseEnter={() => {
                      if (window.innerWidth > 768) setOpenDropdown(entry.key);
                    }}
                    onMouseLeave={() => {
                      if (window.innerWidth > 768) setOpenDropdown(null);
                    }}
                  >
                    <button
                      className={`gov-nav-link ${isActive ? 'active' : ''}`}
                      onClick={() => {
                        if (window.innerWidth <= 768) {
                          setOpenDropdown(isOpen ? null : entry.key);
                        }
                      }}
                    >
                      {entry.label}
                      <ChevronDown className="chevron" />
                    </button>
                    <div className="gov-dropdown">
                      {entry.items.map(item => {
                        const Icon = item.icon;
                        const itemActive = item.path === location.pathname ||
                          (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
                        return (
                          <NavLink
                            key={item.id}
                            to={item.path}
                            className={`gov-dropdown-link ${itemActive ? 'active' : ''}`}
                            onClick={() => setOpenDropdown(null)}
                          >
                            <Icon />
                            {item.label}
                            {item.id === 'alerts' && activeAlerts.length > 0 && (
                              <span style={{
                                marginLeft: 'auto',
                                fontSize: 10, fontWeight: 700,
                                padding: '1px 6px', borderRadius: 10,
                                background: '#FFEBEE', color: '#C62828',
                              }}>
                                {activeAlerts.length}
                              </span>
                            )}
                          </NavLink>
                        );
                      })}
                    </div>
                  </div>
                );
              }
              return null;
            })}
          </div>

          {/* Mobile Toggle */}
          <button
            className="gov-mobile-toggle"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X style={{ width: 20, height: 20 }} /> : <Menu style={{ width: 20, height: 20 }} />}
          </button>

          {/* Search on nav bar */}
          <div
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '6px 12px', borderRadius: 6,
              background: 'rgba(255,255,255,0.12)',
              border: '1px solid rgba(255,255,255,0.15)',
              cursor: 'pointer',
            }}
            className="hidden md:flex"
          >
            <Search style={{ width: 14, height: 14, color: 'rgba(255,255,255,0.6)' }} />
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>Search...</span>
          </div>
        </div>
      </nav>

      {/* ── Alert Ticker Bar ── */}
      {(activeAlerts.length > 0 || upcomingDeadlines.length > 0) && (
        <div className="gov-ticker-bar">
          <div className="gov-ticker-inner">
            <div className="gov-ticker-label">
              <Bell style={{ width: 10, height: 10 }} />
              LIVE
            </div>
            <div className="gov-ticker-content">
              {criticalAlerts.slice(0, 2).map((alert, i) => (
                <div
                  key={alert.id}
                  className="gov-ticker-item"
                  onClick={() => navigate('/alerts')}
                >
                  <span className="gov-ticker-dot critical" />
                  <span style={{ fontWeight: 600, color: '#C62828', fontSize: 11 }}>CRITICAL:</span>
                  <span>{alert.description.substring(0, 60)}...</span>
                </div>
              ))}
              {highAlerts.slice(0, 1).map(alert => (
                <div
                  key={alert.id}
                  className="gov-ticker-item"
                  onClick={() => navigate('/alerts')}
                >
                  <span className="gov-ticker-dot high" />
                  <span style={{ fontWeight: 500, color: '#E65100', fontSize: 11 }}>HIGH:</span>
                  <span>{alert.description.substring(0, 50)}...</span>
                </div>
              ))}
              {upcomingDeadlines.length > 0 && (
                <>
                  <span className="gov-ticker-separator" />
                  <div
                    className="gov-ticker-item"
                    onClick={() => navigate('/compliance')}
                  >
                    <span className="gov-ticker-dot deadline" />
                    <span style={{ fontWeight: 600, color: '#E65100', fontSize: 11 }}>
                      {upcomingDeadlines.length} Upcoming Deadlines
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
