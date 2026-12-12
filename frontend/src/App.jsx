import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import LandingPage from './components/LandingPage';
import LoginForm from './components/LoginForm';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import BrandLogo from './components/BrandLogo';
import apiClient from './services/api';
import './App.css';

// Code-split route/view components with React.lazy for instant initial page loads
const MemberDirectory = lazy(() => import('./components/MemberDirectory'));
const RoleDashboard = lazy(() => import('./components/RoleDashboard'));
const MemberDashboard = lazy(() => import('./components/MemberDashboard'));
const TrainerDashboard = lazy(() => import('./components/TrainerDashboard'));
const ReceptionDashboard = lazy(() => import('./components/ReceptionDashboard'));
const UserManagement = lazy(() => import('./components/UserManagement'));
const AuditLogViewer = lazy(() => import('./components/AuditLogViewer'));
const SubscriptionManagement = lazy(() => import('./components/SubscriptionManagement'));
const PaymentLedger = lazy(() => import('./components/PaymentLedger'));
const AttendanceScanner = lazy(() => import('./components/AttendanceScanner'));
const MemberAttendanceHistory = lazy(() => import('./components/MemberAttendanceHistory'));
const MemberMembershipCardView = lazy(() => import('./components/MemberMembershipCardView'));
const MemberGroupClassesView = lazy(() => import('./components/MemberGroupClassesView'));
const TrainerManagement = lazy(() => import('./components/TrainerManagement'));
const FitnessClassManagement = lazy(() => import('./components/FitnessClassManagement'));
const WorkoutManagement = lazy(() => import('./components/WorkoutManagement'));
const ExerciseLibrary = lazy(() => import('./components/ExerciseLibrary'));
const MemberProgress = lazy(() => import('./components/MemberProgress'));
const EquipmentManagement = lazy(() => import('./components/EquipmentManagement'));
const ReceptionNotificationsView = lazy(() => import('./components/ReceptionNotificationsView'));
const ReceptionProfileView = lazy(() => import('./components/ReceptionProfileView'));
const ChangePasswordModal = lazy(() => import('./components/ChangePasswordModal'));
const ChapaVerificationModal = lazy(() => import('./components/ChapaVerificationModal'));

function ViewLoadingSkeleton() {
  return (
    <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="skeleton-pulse" style={{ width: '220px', height: '32px', borderRadius: '8px' }} />
        <div className="skeleton-pulse" style={{ width: '120px', height: '36px', borderRadius: '8px' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton-pulse" style={{ height: '94px', borderRadius: '12px' }} />
        ))}
      </div>
      <div className="skeleton-pulse" style={{ height: '340px', borderRadius: '12px' }} />
    </div>
  );
}

function GymCoreApp() {
  const { isAuthenticated, isLoading, primaryRole, user, hasRole } = useAuth();
  const [activeView, setActiveView] = useState('dashboard'); // Default to Overview Dashboard matching Image 1
  const [initialResetParams, setInitialResetParams] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const resetToken = params.get('reset_token');
      if (resetToken) {
        return {
          token: resetToken,
          email: params.get('email') || '',
        };
      }
    } catch {
      // ignore URL parsing errors
    }
    return null;
  });
  const [publicView, setPublicView] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('reset_token') || window.location.pathname === '/login' || window.location.hash === '#login') {
        return 'login';
      }
    } catch {
      if (window.location.pathname === '/login' || window.location.hash === '#login') {
        return 'login';
      }
    }
    return 'landing';
  });
  const [navParams, setNavParams] = useState(null);
  const [navToken, setNavToken] = useState(0);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [chapaVerificationRef, setChapaVerificationRef] = useState(null);

  // Reset view to overview dashboard whenever active user switches (e.g. login/logout)
  useEffect(() => {
    setTimeout(() => {
      setActiveView('dashboard');
    }, 0);
  }, [user?.id]);

  // Intercept Chapa return redirect & email password reset links
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const paymentProvider = params.get('payment');
      const merchantRef = params.get('merchant_reference') || params.get('reference') || params.get('trx_ref') || params.get('tx_ref');
      const resetToken = params.get('reset_token');

      if ((paymentProvider === 'chapa' || merchantRef) && merchantRef) {
        // Clean query parameters from URL bar immediately to prevent repeated verification on refresh
        const cleanUrl = window.location.origin + window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);

        // Open verification modal with the merchant reference asynchronously
        setTimeout(() => setChapaVerificationRef(merchantRef), 0);
      } else if (resetToken) {
        const cleanUrl = window.location.origin + window.location.pathname + '#login';
        window.history.replaceState({}, document.title, cleanUrl);
      }
    } catch (e) {
      console.error('Error parsing return redirect parameters:', e);
    }
  }, []);

  // Seamless navigation with parameters (e.g. { openRegister: true })
  const handleNavigate = (view, params = null) => {
    setNavParams(params);
    setNavToken((n) => n + 1);
    setActiveView(view);
  };

  // White theme as default, with persistence
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('gymcore_theme') || 'light';
  });

  // Collapsible sidebar state with persistence
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    return localStorage.getItem('gymcore_sidebar_collapsed') === 'true';
  });

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('gymcore_sidebar_collapsed', String(next));
      return next;
    });
  };

  // Keyboard shortcut Ctrl+B to toggle sidebar
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const effectiveTheme = isAuthenticated ? theme : 'dark';
    document.documentElement.setAttribute('data-theme', effectiveTheme);
    document.body.className = `theme-${effectiveTheme}`;
    localStorage.setItem('gymcore_theme', theme);
  }, [theme, isAuthenticated]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // Global Refresh Key to instantly reload any active view on demand
  const [refreshKey, setRefreshKey] = useState(0);
  const handleRefresh = useCallback(() => {
    apiClient.clearCache();
    setRefreshKey((k) => k + 1);
  }, []);

  const openMemberLogin = useCallback(() => {
    setPublicView('login');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const openLandingHome = useCallback(() => {
    setPublicView('landing');
    if (window.location.hash === '#login') {
      window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  if (isLoading) {
    return (
      <div className="gymcore-container" style={{ flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 28px',
            borderBottom: `1px solid ${theme === 'light' ? 'rgba(226,232,240,0.8)' : 'rgba(148,163,184,0.16)'}`,
          }}
        >
          <BrandLogo variant="login" size={96} showSubtext={false} />
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <div className="skeleton-pulse" style={{ width: 96, height: 32, borderRadius: 8 }} />
            <div className="skeleton-pulse" style={{ width: 34, height: 34, borderRadius: '50%' }} />
          </div>
        </div>
        <ViewLoadingSkeleton />
      </div>
    );
  }

  if (!isAuthenticated) {
    if (publicView === 'login') {
      return (
        <LoginForm
          theme={theme}
          onToggleTheme={toggleTheme}
          onBackToHome={openLandingHome}
          initialResetParams={initialResetParams}
          onResetParamsConsumed={() => setInitialResetParams(null)}
        />
      );
    }
    return <LandingPage onMemberLogin={openMemberLogin} />;
  }

  // Titles mapping based on active view (clean SaaS header titles with no dense text)
  const firstName = user?.name ? user.name.split(' ')[0] : 'Selam';
  const isMember = (primaryRole === 'member' || hasRole('member')) && !hasRole('admin') && !hasRole('owner') && !hasRole('trainer') && !hasRole('receptionist');
  const viewTitles = {
    dashboard: {
      title: `Welcome back, ${firstName}!`,
      subtitle: '',
    },
    members: { title: 'Members', subtitle: '' },
    memberships: { title: isMember ? 'My Membership' : 'Membership Plans', subtitle: '' },
    payments: { title: isMember ? 'Payments & QR Card' : 'Payments', subtitle: '' },
    attendance: { title: isMember ? 'Attendance History' : 'Attendance', subtitle: '' },
    classes: { title: isMember ? 'Group Classes' : (primaryRole === 'trainer' ? 'My Classes' : 'Classes'), subtitle: '' },
    notifications: { title: 'Notifications', subtitle: '' },
    profile: { title: isMember ? 'My Profile' : 'Profile', subtitle: '' },
    trainers: { title: 'Trainers', subtitle: '' },
    exercises: { title: 'Exercise Library', subtitle: '' },
    progress: { title: isMember ? 'My Progress' : 'Member Progress', subtitle: '' },
    workouts: { title: isMember ? 'My Workout Plans' : 'Workouts', subtitle: '' },
    equipment: { title: 'Equipment', subtitle: '' },
    expenses: { title: 'Expenses', subtitle: '' },
    users: { title: 'Staff & Users', subtitle: '' },
    audit: { title: 'Audit Trail', subtitle: '' },
  };

  const currentMeta = viewTitles[activeView] || { title: 'Dashboard', subtitle: '' };

  return (
    <div className="gymcore-app-shell">
      {/* Fixed Left Sidebar with Collapsible State */}
      <Sidebar
        activeView={activeView}
        onViewChange={(v) => handleNavigate(v, null)}
        onOpenPasswordModal={() => setIsPasswordModalOpen(true)}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={toggleSidebar}
      />

      {/* Main Content Area (Automatically adjusts width when sidebar collapses) */}
      <div className={`gymcore-main-wrapper ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <Header
          title={currentMeta.title}
          subtitle={currentMeta.subtitle}
          theme={theme}
          onToggleTheme={toggleTheme}
          onNavigate={handleNavigate}
          onRefresh={handleRefresh}
        />

        <main className="gymcore-content-body" key={refreshKey}>
          <Suspense fallback={<ViewLoadingSkeleton />}>
            {activeView === 'members' && (
              <MemberDirectory
                initialOpenRegister={Boolean(navParams?.openRegister)}
                initialSearch={navParams?.search || ''}
                initialAction={navParams?.action || ''}
                initialMemberId={navParams?.memberId || null}
                initialNavToken={navToken}
              />
            )}
            {activeView === 'memberships' && (
              isMember ? (
                <MemberMembershipCardView onNavigate={handleNavigate} />
              ) : (
                <SubscriptionManagement
                  initialSearch={navParams?.search || ''}
                  initialSubscriptionId={navParams?.subscriptionId || null}
                  initialOpenRenew={Boolean(navParams?.openRenew)}
                  initialNavToken={navToken}
                />
              )
            )}
            {(activeView === 'payments' || activeView === 'expenses') && (
              <PaymentLedger
                initialTab={activeView === 'expenses' ? 'expenses' : (navParams?.subTab || 'payments')}
                initialOpenRecordExpense={Boolean(navParams?.openRecordExpense)}
                initialNavToken={navToken}
                onNavigate={handleNavigate}
              />
            )}
            {activeView === 'attendance' && (
              isMember ? (
                <MemberAttendanceHistory onNavigate={handleNavigate} />
              ) : (
                <AttendanceScanner
                  onNavigateToMemberships={() => handleNavigate('memberships')}
                />
              )
            )}
            {activeView === 'dashboard' && (
              primaryRole === 'receptionist' ? (
                <ReceptionDashboard onNavigate={handleNavigate} />
              ) : isMember ? (
                <MemberDashboard onNavigate={handleNavigate} />
              ) : primaryRole === 'trainer' ? (
                <TrainerDashboard onNavigate={handleNavigate} />
              ) : (
                <RoleDashboard onNavigate={handleNavigate} />
              )
            )}
            {activeView === 'trainers' && <TrainerManagement />}
            {activeView === 'classes' && (
              isMember ? (
                <MemberGroupClassesView onNavigate={handleNavigate} />
              ) : (
                <FitnessClassManagement
                  initialOpenSchedule={Boolean(navParams?.openSchedule)}
                />
              )
            )}
            {activeView === 'notifications' && (
              <ReceptionNotificationsView onNavigate={handleNavigate} />
            )}
            {activeView === 'profile' && (
              <ReceptionProfileView
                onOpenPasswordModal={() => setIsPasswordModalOpen(true)}
                onNavigate={handleNavigate}
              />
            )}
            {activeView === 'workouts' && <WorkoutManagement onNavigate={handleNavigate} />}
            {activeView === 'exercises' && <ExerciseLibrary onNavigate={handleNavigate} />}
            {activeView === 'progress' && (
              <MemberProgress
                onNavigate={handleNavigate}
                initialMemberId={navParams?.member_id}
                initialExerciseId={navParams?.exercise_id}
              />
            )}
            {activeView === 'equipment' && <EquipmentManagement />}
            {activeView === 'users' && <UserManagement />}
            {activeView === 'audit' && <AuditLogViewer />}

            {/* Change Password Modal */}
            {isPasswordModalOpen && (
              <ChangePasswordModal
                isOpen={isPasswordModalOpen}
                onClose={() => setIsPasswordModalOpen(false)}
              />
            )}

            {/* Chapa Return Redirect Verification Modal */}
            {Boolean(chapaVerificationRef) && (
              <ChapaVerificationModal
                isOpen={Boolean(chapaVerificationRef)}
                merchantReference={chapaVerificationRef}
                onClose={() => setChapaVerificationRef(null)}
                onVerified={() => {
                  setActiveView('memberships');
                }}
              />
            )}
          </Suspense>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <GymCoreApp />
    </AuthProvider>
  );
}
