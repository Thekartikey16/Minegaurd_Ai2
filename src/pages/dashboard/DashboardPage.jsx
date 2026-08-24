import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import KPICard from '../../components/common/KPICard';
import { RiskBadge, AIBadge } from '../../components/common/Badges';
import { ChartCard } from '../../components/common/UIComponents';
import { mockMines } from '../../data/mockMines';
import { mockViolations, getViolationStats } from '../../data/mockViolations';
import { mockInspections, getInspectionStats } from '../../data/mockInspections';
import { mockAlerts, getAlertStats } from '../../data/mockAlerts';
import { mockCompliance, getComplianceStats } from '../../data/mockCompliance';
import { mockAIInsights } from '../../data/mockAIInsights';
import { formatDate, formatRelativeTime } from '../../utils/formatters';
import {
  Pickaxe, ShieldCheck, AlertTriangle, ClipboardCheck,
  Bell, Search, TrendingUp, BrainCircuit, Eye,
  ArrowRight, Clock, ShieldAlert, Activity,
  PieChart as PieChartIcon, BarChart3, LineChart as LineChartIcon,
  ChevronRight, Shield, Landmark, Calendar,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Area, AreaChart, Legend,
} from 'recharts';

const CHART_COLORS = ['#138808', '#F57F17', '#C62828', '#7f1d1d'];
const GOV_BLUE = '#0d47a1';
const SAFFRON = '#FF9933';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const violationStats = getViolationStats();
  const inspectionStats = getInspectionStats();
  const alertStats = getAlertStats();
  const complianceStats = getComplianceStats();
  const [activeIndicator, setActiveIndicator] = useState('risk');

  const riskDistribution = useMemo(() => {
    const dist = { Low: 0, Medium: 0, High: 0, Critical: 0 };
    mockMines.forEach(m => {
      if (m.riskScore <= 25) dist.Low++;
      else if (m.riskScore <= 50) dist.Medium++;
      else if (m.riskScore <= 75) dist.High++;
      else dist.Critical++;
    });
    return Object.entries(dist).map(([name, value]) => ({ name, value }));
  }, []);

  const complianceByStatus = useMemo(() => [
    { name: 'Compliant', value: complianceStats.compliant, color: '#138808' },
    { name: 'Pending', value: complianceStats.pending, color: '#F57F17' },
    { name: 'Overdue', value: complianceStats.overdue, color: '#C62828' },
    { name: 'Non-Compliant', value: complianceStats.nonCompliant, color: '#7f1d1d' },
    { name: 'Under Review', value: complianceStats.underReview, color: '#0d47a1' },
  ], [complianceStats]);

  const violationBySeverity = useMemo(() => {
    const sev = { Low: 0, Medium: 0, High: 0, Critical: 0 };
    mockViolations.forEach(v => {
      const key = v.severity.charAt(0).toUpperCase() + v.severity.slice(1);
      sev[key] = (sev[key] || 0) + 1;
    });
    return Object.entries(sev).map(([name, count]) => ({ name, count }));
  }, []);

  const complianceTrend = [
    { month: 'Mar', rate: 72, violations: 8 },
    { month: 'Apr', rate: 68, violations: 12 },
    { month: 'May', rate: 70, violations: 10 },
    { month: 'Jun', rate: 74, violations: 9 },
    { month: 'Jul', rate: 78, violations: 7 },
    { month: 'Aug', rate: 76, violations: 8 },
  ];

  const highRiskMines = mockMines.filter(m => m.riskScore > 50).sort((a, b) => b.riskScore - a.riskScore);
  const recentAlerts = [...mockAlerts].filter(a => a.status !== 'resolved').slice(0, 5);
  const upcomingDeadlines = [...mockCompliance].filter(c => c.status === 'pending').sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 5);
  const recentInsights = mockAIInsights.filter(i => i.verificationStatus === 'pending').slice(0, 3);

  const compliantMines = mockMines.filter(m => m.complianceScore >= 80).length;
  const atRiskMines = mockMines.filter(m => m.riskScore > 50 && m.riskScore <= 75).length;
  const criticalMines = mockMines.filter(m => m.riskScore > 75).length;
  const overdueItems = complianceStats.overdue;

  const indicators = [
    { id: 'risk', label: 'Risk Distribution', icon: PieChartIcon },
    { id: 'compliance', label: 'Compliance Status', icon: BarChart3 },
    { id: 'trend', label: 'Compliance Trend', icon: LineChartIcon },
    { id: 'violations', label: 'Violations by Severity', icon: AlertTriangle },
  ];

  const today = new Date();
  const dateStr = today.toLocaleDateString('en-IN', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  return (
    <div className="page-container space-y-6">
      {/* ── Government Welcome Banner ── */}
      <div className="gov-welcome-banner">
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4, letterSpacing: '-0.01em' }}>
              Welcome back, {user?.fullName?.split(' ')[0]}
            </h1>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)' }}>
              AI-Powered Coal Mine Governance & Compliance Monitoring Dashboard
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '6px 12px', background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8,
              fontSize: 12, color: 'rgba(255,255,255,0.6)',
            }}>
              <Calendar style={{ width: 14, height: 14 }} />
              {dateStr}
            </div>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '6px 12px', background: 'rgba(19,136,8,0.1)',
              border: '1px solid rgba(19,136,8,0.2)', borderRadius: 8,
              fontSize: 12, color: '#4caf50', fontWeight: 600,
            }}>
              <Activity style={{ width: 14, height: 14 }} />
              System Online • Latency 18ms
            </div>
          </div>
        </div>
      </div>

      {/* ── KPI Cards Row 1 ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard title="Total Mines" value={mockMines.length} icon={Pickaxe} color={GOV_BLUE}
          subtitle={`${compliantMines} compliant`} trend="up" trendValue="+2 this quarter"
          onClick={() => navigate('/mines')} />
        <KPICard title="Open Violations" value={violationStats.open} icon={AlertTriangle} color="#C62828"
          subtitle={`${violationStats.critical} critical`} trend="down" trendValue="-3 from last month"
          onClick={() => navigate('/violations')} />
        <KPICard title="Pending Inspections" value={inspectionStats.scheduled} icon={Search} color="#1565c0"
          subtitle={`${inspectionStats.completed} completed`}
          onClick={() => navigate('/inspections')} />
        <KPICard title="Active Alerts" value={alertStats.active} icon={Bell} color={SAFFRON}
          subtitle={`${alertStats.critical} critical alerts`}
          onClick={() => navigate('/alerts')} />
      </div>

      {/* ── KPI Cards Row 2 ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard title="Compliant Mines" value={compliantMines} icon={ShieldCheck} color="#138808"
          subtitle={`${Math.round(compliantMines / mockMines.length * 100)}% of total`} />
        <KPICard title="At-Risk Mines" value={atRiskMines} icon={ShieldAlert} color="#F57F17" />
        <KPICard title="Critical Mines" value={criticalMines} icon={Activity} color="#7f1d1d"
          subtitle="Immediate attention required" />
        <KPICard title="Overdue Compliance" value={overdueItems} icon={Clock} color="#C62828"
          subtitle="Action needed"
          onClick={() => navigate('/compliance')} />
      </div>

      {/* ── Key Indicators Section (mines.gov.in style) ── */}
      <div className="gov-key-indicators">
        <div className="gov-key-indicators-header">
          <div>
            <h2>Key Indicators</h2>
            <div className="underline-accent" />
          </div>
        </div>
        <div className="gov-key-indicators-body">
          {/* Left Tabs */}
          <div className="gov-ki-tabs">
            {indicators.map(ind => {
              const Icon = ind.icon;
              return (
                <button
                  key={ind.id}
                  className={`gov-ki-tab ${activeIndicator === ind.id ? 'active' : ''}`}
                  onClick={() => setActiveIndicator(ind.id)}
                >
                  <Icon />
                  {ind.label}
                  <ChevronRight style={{ marginLeft: 'auto', width: 14, height: 14, opacity: activeIndicator === ind.id ? 0.8 : 0.3 }} />
                </button>
              );
            })}
          </div>

          {/* Right Chart Area */}
          <div className="gov-ki-chart-area">
            {activeIndicator === 'risk' && (
              <>
                <h3 className="gov-ki-chart-title">Risk Distribution — All Mines</h3>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <ResponsiveContainer width="60%" height={260}>
                    <PieChart>
                      <Pie data={riskDistribution} dataKey="value" cx="50%" cy="50%" innerRadius={60} outerRadius={95}
                        paddingAngle={4} strokeWidth={0}>
                        {riskDistribution.map((_, i) => (
                          <Cell key={i} fill={CHART_COLORS[i]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {riskDistribution.map((item, i) => (
                      <div key={item.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ width: 12, height: 12, borderRadius: '50%', background: CHART_COLORS[i] }} />
                          <span style={{ fontSize: 13, color: '#546e7a' }}>{item.name}</span>
                        </div>
                        <span style={{ fontSize: 14, fontWeight: 700, color: '#1a1a2e' }}>{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {activeIndicator === 'compliance' && (
              <>
                <h3 className="gov-ki-chart-title">Compliance Status — Record Distribution</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={complianceByStatus} layout="vertical" margin={{ left: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" fontSize={12} />
                    <YAxis type="category" dataKey="name" fontSize={12} width={100} />
                    <Tooltip />
                    <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={22}>
                      {complianceByStatus.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </>
            )}

            {activeIndicator === 'trend' && (
              <>
                <h3 className="gov-ki-chart-title">Compliance Rate Trend — Monthly</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={complianceTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
                    <Area type="monotone" dataKey="rate" name="Compliance %" stroke="#138808" fill="#13880820" strokeWidth={2} />
                    <Area type="monotone" dataKey="violations" name="Violations" stroke="#C62828" fill="#C6282815" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </>
            )}

            {activeIndicator === 'violations' && (
              <>
                <h3 className="gov-ki-chart-title">Violations by Severity — All Records</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={violationBySeverity}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={50}>
                      {violationBySeverity.map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── High Risk Mines + Recent Alerts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* High Risk Mines */}
        <div className="card-gov">
          <div className="card-gov-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldAlert style={{ width: 16, height: 16, color: SAFFRON }} />
              High-Risk Mines
            </div>
            <button onClick={() => navigate('/mines')} className="btn btn-ghost btn-sm" style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12 }}>
              View All <ArrowRight style={{ width: 12, height: 12 }} />
            </button>
          </div>
          <div className="card-gov-body">
            <p style={{ fontSize: 12, color: '#90a4ae', marginBottom: 12 }}>Mines requiring immediate attention</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {highRiskMines.length === 0 ? (
                <p style={{ fontSize: 13, color: '#bdbdbd', textAlign: 'center', padding: 32 }}>No high-risk mines</p>
              ) : (
                highRiskMines.map(mine => (
                  <div key={mine.id}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '12px 14px', background: '#fafafa', borderRadius: 8,
                      border: '1px solid #eeeeee', cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                    onClick={() => navigate(`/mines/${mine.id}`)}
                    onMouseEnter={e => { e.currentTarget.style.background = '#E3F2FD'; e.currentTarget.style.borderColor = '#90caf9'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = '#fafafa'; e.currentTarget.style.borderColor = '#eeeeee'; }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontSize: 13, fontWeight: 600, color: '#1a1a2e' }}>{mine.name}</p>
                      <p style={{ fontSize: 11, color: '#90a4ae' }}>{mine.state} • {mine.district}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ fontSize: 18, fontWeight: 700, color: '#1a1a2e' }}>{mine.riskScore}</p>
                        <p style={{ fontSize: 9, color: '#90a4ae', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Risk Score</p>
                      </div>
                      <RiskBadge level={mine.riskScore > 75 ? 'critical' : 'high'} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Recent Alerts */}
        <div className="card-gov">
          <div className="card-gov-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bell style={{ width: 16, height: 16, color: SAFFRON }} />
              Recent Alerts
            </div>
            <button onClick={() => navigate('/alerts')} className="btn btn-ghost btn-sm" style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12 }}>
              View All <ArrowRight style={{ width: 12, height: 12 }} />
            </button>
          </div>
          <div className="card-gov-body">
            <p style={{ fontSize: 12, color: '#90a4ae', marginBottom: 12 }}>Active and unresolved notifications</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recentAlerts.map(alert => {
                const severityColors = { critical: '#7f1d1d', high: '#C62828', medium: '#F57F17', low: '#0d47a1' };
                return (
                  <div key={alert.id} style={{
                    display: 'flex', alignItems: 'flex-start', gap: 10,
                    padding: '12px 14px', background: '#fafafa', borderRadius: 8,
                    border: '1px solid #eeeeee',
                  }}>
                    <div style={{
                      width: 8, height: 8, borderRadius: '50%', marginTop: 5, flexShrink: 0,
                      background: severityColors[alert.severity],
                    }} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <p style={{ fontSize: 13, color: '#1a1a2e', lineHeight: 1.4 }}>{alert.description}</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                        <span style={{ fontSize: 11, color: '#90a4ae' }}>{alert.mineName}</span>
                        <span style={{ color: '#e0e0e0' }}>•</span>
                        <span style={{ fontSize: 11, color: '#90a4ae' }}>{formatRelativeTime(alert.createdAt)}</span>
                      </div>
                    </div>
                    <span className="badge" style={{
                      fontSize: 10, flexShrink: 0,
                      background: `${severityColors[alert.severity]}12`,
                      color: severityColors[alert.severity],
                    }}>
                      {alert.severity}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── Upcoming Deadlines + AI Insights ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Deadlines */}
        <div className="card-gov">
          <div className="card-gov-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock style={{ width: 16, height: 16, color: SAFFRON }} />
              Upcoming Compliance Deadlines
            </div>
          </div>
          <div className="card-gov-body">
            <p style={{ fontSize: 12, color: '#90a4ae', marginBottom: 12 }}>Pending compliance submissions</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {upcomingDeadlines.map(item => (
                <div key={item.id} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '12px 14px', background: '#fafafa', borderRadius: 8,
                  border: '1px solid #eeeeee',
                }}>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 500, color: '#1a1a2e' }}>{item.description}</p>
                    <p style={{ fontSize: 11, color: '#90a4ae' }}>{item.mineName}</p>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 600, color: '#1a1a2e' }}>{formatDate(item.dueDate)}</p>
                    <p style={{ fontSize: 9, color: '#F57F17', textTransform: 'uppercase', fontWeight: 600 }}>Due Date</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Insights */}
        <div className="card-gov">
          <div className="card-gov-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <BrainCircuit style={{ width: 16, height: 16, color: SAFFRON }} />
              AI Insights
              <AIBadge small />
            </div>
            <button onClick={() => navigate('/ai-insights')} className="btn btn-ghost btn-sm" style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12 }}>
              View All <ArrowRight style={{ width: 12, height: 12 }} />
            </button>
          </div>
          <div className="card-gov-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recentInsights.map(insight => (
                <div key={insight.id} style={{
                  padding: '14px 16px',
                  background: 'linear-gradient(135deg, #E3F2FD 0%, #f3e5f5 100%)',
                  border: '1px solid #bbdefb',
                  borderRadius: 8,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <BrainCircuit style={{ width: 14, height: 14, color: '#7b1fa2' }} />
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#4a148c' }}>{insight.mineName}</span>
                    <span style={{
                      marginLeft: 'auto', fontSize: 10, fontWeight: 600,
                      padding: '1px 8px', borderRadius: 4,
                      background: '#e1bee7', color: '#6a1b9a',
                    }}>
                      {Math.round(insight.confidence * 100)}% confidence
                    </span>
                  </div>
                  <p style={{ fontSize: 13, color: '#37474f', lineHeight: 1.4 }}>
                    {insight.insightText.substring(0, 120)}...
                  </p>
                  <div style={{ marginTop: 8 }}>
                    <span style={{
                      fontSize: 10, fontWeight: 600,
                      padding: '2px 8px', borderRadius: 4,
                      background: '#FFF8E1', color: '#F57F17',
                      border: '1px solid #FFE082',
                    }}>
                      ⏳ Pending Verification
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
