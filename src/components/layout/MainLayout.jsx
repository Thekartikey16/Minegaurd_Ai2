import { Outlet } from 'react-router-dom';
import GovHeader from './GovHeader';

export default function MainLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-[var(--color-bg-primary)]">
      {/* Government Header: Tricolor + Brand + Nav + Ticker */}
      <GovHeader />

      {/* Main Content Area */}
      <main className="flex-1 gov-content overflow-x-hidden">
        <Outlet />
      </main>

      {/* Government Footer */}
      <footer style={{
        background: 'linear-gradient(135deg, #0a1929, #0d2137)',
        color: 'rgba(255,255,255,0.5)',
        padding: '20px 24px',
        textAlign: 'center',
        fontSize: 12,
        borderTop: '3px solid #0d47a1',
      }}>
        <div style={{ maxWidth: 1400, margin: '0 auto' }}>
          <p style={{ fontWeight: 600, color: 'rgba(255,255,255,0.7)', marginBottom: 4 }}>
            MineGuard AI — Smart Governance & Compliance Monitoring System
          </p>
          <p>
            Directorate General of Mines Safety • Ministry of Coal • Government of India
          </p>
          <div style={{
            marginTop: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}>
            <span style={{
              padding: '2px 8px',
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 4,
              fontSize: 10,
              fontWeight: 600,
              color: 'rgba(255,255,255,0.5)',
            }}>
              SIH 2026
            </span>
            <span style={{ color: 'rgba(255,255,255,0.2)' }}>•</span>
            <span>CMR-2017 Compliant</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
