import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../context/useAuth';
import apiClient from '../services/api';
import './MemberGroupClassesView.css';

// Crisp SVG Icons matching mockup design
const Icons = {
  Users: ({ size = 18, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  CheckCircle: ({ size = 18, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  ),
  Star: ({ size = 18, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke={color} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  Flame: ({ size = 18, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  ),
  Calendar: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  Clock: ({ size = 15, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  User: ({ size = 15, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Lightbulb: ({ size = 18, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
    </svg>
  ),
  ArrowRight: ({ size = 14, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  ),
  Check: ({ size = 14, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Dumbbell: ({ size = 28, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6.5 6.5 11 11" />
      <path d="m21 21-1-1a2 2 0 0 0-2.83 0l-1.41 1.41a2 2 0 0 1-2.83 0l-1.41-1.41a2 2 0 0 0-2.83 0L7 22.5" />
      <path d="m3 3 1 1a2 2 0 0 0 2.83 0l1.41-1.41a2 2 0 0 1 2.83 0l1.41 1.41a2 2 0 0 0 2.83 0L17 1.5" />
    </svg>
  ),
};

const INITIAL_DISPLAY_COUNT = 3;

function MemberGroupClassesSkeleton() {
  return (
    <div className="group-class-dash-container" style={{ animation: 'trainerHubFadeIn 0.2s ease-out' }}>
      {/* 4 KPI Cards Skeleton */}
      <section className="clean-kpi-grid">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="clean-kpi-card" style={{ gap: 8 }}>
            <div className="clean-kpi-top">
              <div className="skeleton-pulse" style={{ width: '55%', height: 13, borderRadius: 4 }} />
              <div className="skeleton-pulse" style={{ width: 28, height: 28, borderRadius: 8 }} />
            </div>
            <div className="skeleton-pulse" style={{ width: '65%', height: 24, borderRadius: 6, margin: '4px 0' }} />
            <div className="skeleton-pulse" style={{ width: '45%', height: 12, borderRadius: 4 }} />
          </div>
        ))}
      </section>

      {/* Available Classes Section Skeleton */}
      <section className="class-panel available-panel full-width-panel" style={{ marginTop: 20 }}>
        <div className="class-panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="skeleton-pulse" style={{ width: 28, height: 28, borderRadius: 6 }} />
            <div className="skeleton-pulse" style={{ width: 140, height: 20, borderRadius: 6 }} />
            <div className="skeleton-pulse" style={{ width: 60, height: 20, borderRadius: 12 }} />
          </div>
          <div className="skeleton-pulse" style={{ width: 120, height: 28, borderRadius: 6 }} />
        </div>
        <div className="available-class-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginTop: 16 }}>
          {[1, 2, 3].map((c) => (
            <div key={c} className="skeleton-pulse" style={{ height: 160, borderRadius: 12 }} />
          ))}
        </div>
      </section>

      {/* My Bookings Section Skeleton */}
      <section className="class-panel full-width-panel" style={{ marginTop: 24 }}>
        <div className="class-panel-header" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="skeleton-pulse" style={{ width: 28, height: 28, borderRadius: 6 }} />
          <div className="skeleton-pulse" style={{ width: 130, height: 20, borderRadius: 6 }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
          {[1, 2].map((b) => (
            <div key={b} className="skeleton-pulse" style={{ width: '100%', height: 70, borderRadius: 10 }} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default function MemberGroupClassesView({ onNavigate }) {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Toggle for viewing all classes vs initial 3 classes
  const [showAllClasses, setShowAllClasses] = useState(false);

  // Track personal enrolled classes strictly from API: map classId -> { status: 'reserved' | 'attended' }
  // ZERO fake / random bookings by default
  const [myBookingsMap, setMyBookingsMap] = useState({});

  // Fetch real fitness classes from API
  const fetchClasses = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await apiClient.getFitnessClasses();
      const list = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []);
      setClasses(list);

      // Populate member's personal bookings strictly from real data
      const memberIdStr = String(user?.id);
      const map = {};
      list.forEach((c) => {
        if (c.is_booked_by_current_user && c.my_booking_status) {
          map[c.id] = { status: c.my_booking_status, bookingId: c.my_booking_id };
        } else if (c.bookings && Array.isArray(c.bookings)) {
          const b = c.bookings.find((item) => String(item.member_id) === memberIdStr && item.status !== 'cancelled');
          if (b) {
            map[c.id] = {
              status: b.status,
              bookingId: b.id,
            };
          }
        }
      });
      setMyBookingsMap(map);
    } catch (err) {
      console.warn('Could not load classes from API:', err);
      setClasses([]);
      setMyBookingsMap({});
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchClasses();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchClasses]);

  // Available classes list
  const availableClasses = useMemo(() => {
    return Array.isArray(classes) ? classes : [];
  }, [classes]);

  // Sliced available classes: first 3 sessions initially, or all when expanded
  const displayedAvailableClasses = useMemo(() => {
    if (showAllClasses) return availableClasses;
    return availableClasses.slice(0, INITIAL_DISPLAY_COUNT);
  }, [availableClasses, showAllClasses]);

  // Derived user bookings: strictly classes the member has ACTUALLY booked (no random classes)
  const myBookings = useMemo(() => {
    if (!classes || classes.length === 0) return [];
    return classes.filter((c) => Boolean(myBookingsMap[c.id]));
  }, [classes, myBookingsMap]);

  // Derived attendance counts from real bookings
  const attendedCount = useMemo(() => {
    return myBookings.filter((c) => myBookingsMap[c.id]?.status === 'attended').length;
  }, [myBookings, myBookingsMap]);

  const attendanceRate = useMemo(() => {
    if (myBookings.length === 0) return 0;
    return Math.round((attendedCount / myBookings.length) * 100);
  }, [attendedCount, myBookings.length]);

  // "Your Next Class" is the earliest active booked class (if any)
  const nextClass = useMemo(() => {
    return myBookings[0] || null;
  }, [myBookings]);

  // Helper to resolve clean class category
  const getCategory = (c) => {
    if (c.category) return c.category;
    const lower = (c.name || '').toLowerCase();
    if (lower.includes('yoga')) return 'Yoga';
    if (lower.includes('hiit')) return 'HIIT';
    if (lower.includes('zumba')) return 'Zumba';
    if (lower.includes('spin')) return 'Spin';
    return 'Fitness';
  };

  // Helper to resolve image
  const getImage = (c) => {
    if (c.image_url) return c.image_url;
    if (c.image) return c.image;
    const cat = getCategory(c).toLowerCase();
    if (cat.includes('yoga')) return '/classes/yoga.jpg';
    if (cat.includes('hiit')) return '/classes/hiit.jpg';
    if (cat.includes('zumba')) return '/classes/core.jpg';
    if (cat.includes('spin')) return '/classes/spin.jpg';
    return '/classes/strength.jpg';
  };

  // Format date & time
  const formatSchedule = (c) => {
    if (c.day_name && c.time_str) return `${c.day_name}, ${c.time_str}`;
    if (c.start_time) {
      const d = new Date(c.start_time);
      if (!isNaN(d.getTime())) {
        const dayStr = d.toLocaleDateString('en-US', { weekday: 'short' });
        const timeStr = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
        return `${dayStr}, ${timeStr}`;
      }
    }
    return 'Scheduled';
  };

  const formatDateOnly = (c) => {
    if (c.start_time) {
      const d = new Date(c.start_time);
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
      }
    }
    return 'Scheduled';
  };

  const formatTimeOnly = (c) => {
    if (c.time_str) return c.time_str;
    if (c.start_time) {
      const d = new Date(c.start_time);
      if (!isNaN(d.getTime())) {
        return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      }
    }
    return 'Time live';
  };

  if (isLoading) {
    return <MemberGroupClassesSkeleton />;
  }

  return (
    <div className="group-class-dash-container">
      {onNavigate && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
          <button
            type="button"
            className="class-view-all-link"
            onClick={() => onNavigate('dashboard')}
            style={{ fontWeight: 600 }}
          >
            <span>← Back to Dashboard</span>
          </button>
        </div>
      )}

      {/* ─── 1. TOP ROW: 4 RECEPTION-STYLE KPI CARDS ─────────────────────── */}
      <section className="clean-kpi-grid">
        {/* Card 1: Upcoming Classes */}
        <div className="clean-kpi-card">
          <div className="clean-kpi-top">
            <span className="kpi-label">Upcoming Classes</span>
            <div className="clean-kpi-icon" title="Upcoming Classes">
              <Icons.Users size={15} />
            </div>
          </div>
          <div className="kpi-value">{availableClasses.length} Sessions</div>
          <span className="kpi-trend trend-positive">Open on schedule</span>
        </div>

        {/* Card 2: Total Bookings */}
        <div className="clean-kpi-card">
          <div className="clean-kpi-top">
            <span className="kpi-label">Total Bookings</span>
            <div className="clean-kpi-icon" title="Total Bookings" style={{ color: '#16a34a', background: 'rgba(34, 197, 94, 0.12)' }}>
              <Icons.CheckCircle size={15} />
            </div>
          </div>
          <div className="kpi-value">{myBookings.length} Reserved</div>
          <span className={`kpi-trend ${myBookings.length > 0 ? 'trend-positive' : ''}`}>
            {myBookings.length > 0 ? 'Active enrollments' : 'No active bookings'}
          </span>
        </div>

        {/* Card 3: Attendance Rate (Real) */}
        <div className="clean-kpi-card">
          <div className="clean-kpi-top">
            <span className="kpi-label">Attendance Rate</span>
            <div className="clean-kpi-icon" title="Attendance Rate">
              <Icons.Star size={15} color="#ff8a00" />
            </div>
          </div>
          <div className="kpi-value">
            {myBookings.length > 0 ? `${attendanceRate}%` : '—'}
          </div>
          <span className={`kpi-trend ${myBookings.length > 0 ? 'trend-positive' : ''}`}>
            {myBookings.length > 0 ? `${attendedCount} of ${myBookings.length} booked` : 'No enrollments yet'}
          </span>
        </div>

        {/* Card 4: Classes Attended (Real) */}
        <div className="clean-kpi-card">
          <div className="clean-kpi-top">
            <span className="kpi-label">Classes Attended</span>
            <div className="clean-kpi-icon" title="Classes Attended">
              <Icons.Flame size={15} />
            </div>
          </div>
          <div className="kpi-value">{attendedCount} Completed</div>
          <span className={`kpi-trend ${attendedCount > 0 ? 'trend-positive' : ''}`}>
            {attendedCount > 0 ? 'Verified check-ins' : 'No completed classes yet'}
          </span>
        </div>
      </section>

      {/* ─── 2. AVAILABLE CLASSES (FIRST FULL-WIDTH SECTION) ─────────────── */}
      <section className="class-panel available-panel full-width-panel">
        <div className="class-panel-header">
          <div className="class-panel-title-group">
            <span className="class-panel-header-icon"><Icons.Calendar size={18} /></span>
            <h3 className="class-panel-title">Available Classes</h3>
            <span className="classes-counter-chip">
              {showAllClasses ? `${availableClasses.length} of ${availableClasses.length}` : `${displayedAvailableClasses.length} of ${availableClasses.length}`}
            </span>
          </div>

          {availableClasses.length > INITIAL_DISPLAY_COUNT && (
            <button
              type="button"
              className="class-view-all-link"
              onClick={() => setShowAllClasses((prev) => !prev)}
              title={showAllClasses ? 'Collapse to 3 classes' : 'Show all available classes'}
            >
              <span>{showAllClasses ? 'Show Less' : `View All Classes (${availableClasses.length})`}</span>
              <Icons.ArrowRight
                size={13}
                style={{
                  transform: showAllClasses ? 'rotate(-90deg)' : 'none',
                  transition: 'transform 0.2s ease',
                }}
              />
            </button>
          )}
        </div>

        {/* Cards Grid across full width (3 initially, or all when expanded) */}
        {displayedAvailableClasses.length === 0 ? (
          <div className="empty-classes-box">
            <Icons.Calendar size={28} />
            <p>No group fitness classes scheduled at this time.</p>
            <span>New sessions will be posted by gym administrators shortly.</span>
          </div>
        ) : (
          <div className="available-cards-grid">
            {displayedAvailableClasses.map((c) => {
              const bookingEntry = myBookingsMap[c.id];
              const isEnrolled = Boolean(bookingEntry);
              const spotsLeft = Math.max(0, (c.capacity || 20) - (c.booked_count || 0));
              const isFull = spotsLeft <= 0;

              return (
                <div key={c.id} className="class-item-card">
                  {/* Class Image with Category Pill */}
                  <div className="class-img-box">
                    <img src={getImage(c)} alt={c.name} onError={(e) => { e.target.src = '/classes/yoga.jpg'; }} />
                    <span className="class-category-badge">{getCategory(c)}</span>
                  </div>

                  {/* Class Content Body */}
                  <div className="class-item-body">
                    <h4 className="class-item-title">{c.name}</h4>

                    <div className="class-item-meta-list">
                      <div className="class-item-meta-row">
                        <span className="meta-icon orange"><Icons.Clock size={14} /></span>
                        <span className="meta-text">{formatSchedule(c)}</span>
                      </div>

                      <div className="class-item-meta-row">
                        <span className="meta-icon"><Icons.User size={14} /></span>
                        <span className="meta-text">{c.trainer_name || c.trainer?.name || 'Dawit Trainer'}</span>
                      </div>

                      <div className="class-item-meta-row">
                        <span className="meta-icon"><Icons.Users size={14} /></span>
                        <span className="meta-text">{c.booked_count || 0} / {c.capacity || 20} spots</span>
                      </div>
                    </div>

                    {/* Clean Session Status Footer (No member booking button) */}
                    <div className="class-status-footer">
                      {isEnrolled ? (
                        <span className="class-enrollment-tag booked">
                          <Icons.Check size={13} />
                          <span>Enrolled Spot</span>
                        </span>
                      ) : isFull ? (
                        <span className="class-enrollment-tag full">
                          Class Full
                        </span>
                      ) : (
                        <span className="class-enrollment-tag open">
                          <span className="status-dot-green" />
                          <span>Open Session ({spotsLeft} spots)</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Expand Toggle Bar if more than 3 classes */}
        {!showAllClasses && availableClasses.length > INITIAL_DISPLAY_COUNT && (
          <div className="view-more-classes-wrap">
            <button
              type="button"
              className="btn-view-more-classes"
              onClick={() => setShowAllClasses(true)}
            >
              <span>View All Available Classes ({availableClasses.length})</span>
              <Icons.ArrowRight size={14} />
            </button>
          </div>
        )}
      </section>

      {/* ─── 3. MY BOOKINGS (BELOW AVAILABLE CLASSES - FULL WIDTH) ────────── */}
      <section className="class-panel bookings-panel full-width-panel">
        <div className="class-panel-header">
          <div className="class-panel-title-group">
            <span className="class-panel-header-icon"><Icons.Calendar size={18} /></span>
            <h3 className="class-panel-title">My Bookings</h3>
            <span className="classes-counter-chip">
              {myBookings.length} {myBookings.length === 1 ? 'Class' : 'Classes'}
            </span>
          </div>
        </div>

        <div className="my-bookings-list-full">
          {myBookings.length === 0 ? (
            /* Clean real-data empty state: No random mock classes shown */
            <div className="empty-bookings-box">
              <Icons.Calendar size={32} />
              <p>No active class bookings</p>
              <span>You are not currently enrolled in any class. Please visit the reception desk or contact gym admin to book a spot in an available session.</span>
            </div>
          ) : (
            <div className="my-bookings-grid">
              {myBookings.map((c) => (
                <div key={c.id} className="my-booking-row">
                  {/* Thumbnail */}
                  <div className="booking-thumb-box">
                    <img src={getImage(c)} alt={c.name} onError={(e) => { e.target.src = '/classes/yoga.jpg'; }} />
                  </div>

                  {/* Class Info */}
                  <div className="booking-meta-box">
                    <h4 className="booking-title">{c.name}</h4>
                    <div className="booking-info-row">
                      <span className="meta-icon"><Icons.Calendar size={13} /></span>
                      <span className="meta-text">{formatDateOnly(c)}</span>
                    </div>
                    <div className="booking-info-row">
                      <span className="meta-icon"><Icons.Clock size={13} /></span>
                      <span className="meta-text">{formatTimeOnly(c)}</span>
                    </div>
                  </div>

                  {/* Real Status Badge (No Member Cancel Button) */}
                  <div className="booking-actions-box">
                    <span className="booking-status-pill confirmed">
                      <span className="status-dot" />
                      {myBookingsMap[c.id]?.status === 'attended'
                        ? 'Attended'
                        : myBookingsMap[c.id]?.status === 'pending'
                        ? 'Pending'
                        : 'Confirmed'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ─── 4. BOTTOM ROW: CLASS TIPS & YOUR NEXT CLASS ─────────────────── */}
      <section className="class-bottom-grid">
        {/* Bottom Left: Class Tips */}
        <div className="class-panel class-tips-panel">
          <div className="tips-content">
            <div className="tips-header">
              <span className="tips-icon-wrap"><Icons.Lightbulb size={20} /></span>
              <h3 className="tips-title">Class Tips</h3>
            </div>
            <p className="tips-subtext">Arrive 10 minutes early and bring a water bottle.</p>
          </div>
          <div className="tips-graphic-wrap">
            <Icons.Dumbbell size={36} color="#ff8a00" />
          </div>
        </div>

        {/* Bottom Right: Your Next Class */}
        <div className="class-panel next-class-panel">
          <div className="class-panel-header">
            <div className="class-panel-title-group">
              <span className="class-panel-header-icon orange-star"><Icons.Star size={17} color="#ff8a00" /></span>
              <h3 className="class-panel-title">Your Next Class</h3>
            </div>
          </div>

          {nextClass ? (
            <div className="next-class-body">
              <div className="next-class-thumb">
                <img src={getImage(nextClass)} alt={nextClass.name} onError={(e) => { e.target.src = '/classes/yoga.jpg'; }} />
              </div>
              <div className="next-class-info">
                <h4 className="next-class-title">{nextClass.name}</h4>
                <div className="next-class-time-row">
                  <span className="meta-icon orange"><Icons.Calendar size={13} /></span>
                  <span className="meta-text">{formatDateOnly(nextClass)} • {formatTimeOnly(nextClass)}</span>
                </div>
              </div>
              <div className="next-class-badge-box">
                <span className="next-class-pill">
                  <span className="status-dot" />
                  Enrolled
                </span>
              </div>
            </div>
          ) : (
            <div className="next-class-body empty">
              <div className="next-class-thumb placeholder">
                <Icons.Calendar size={20} color="#ff8a00" />
              </div>
              <div className="next-class-info">
                <h4 className="next-class-title">No Class Enrolled</h4>
                <div className="next-class-time-row">
                  <span className="meta-text">Visit reception to enroll in an upcoming session</span>
                </div>
              </div>
              <div className="next-class-badge-box">
                <span className="next-class-pill none">
                  None
                </span>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
