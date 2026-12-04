import { useState, useEffect, useCallback } from 'react';
import apiClient from '../services/api';
import { siteConfig, resolveLandingContact } from '../config/siteConfig';
import './LandingPage.css';

function LandingBrandLogo({ showSubtext = true }) {
  return (
    <span className="tl-logo-lockup">
      <span className="tl-logo-badge" aria-hidden="true">
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 5v14M18 5v14M3 8v8M21 8v8M6 12h12" />
        </svg>
      </span>
      <span className="tl-logo-text-wrap">
        <span className="tl-logo-wordmark">
          <span className="tl-logo-tigat">TIGAT</span>
          <span className="tl-logo-gym">GYM</span>
        </span>
        {showSubtext && <span className="tl-logo-subtext">FITNESS FOR LIFE</span>}
      </span>
    </span>
  );
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Us' },
  { id: 'facilities', label: 'Facilities' },
  { id: 'classes', label: 'Group Classes' },
  { id: 'plans', label: 'Membership Plans' },
  { id: 'contact', label: 'Contact' },
];

const WHY_CHOOSE_ITEMS = [
  {
    key: 'equipment',
    title: 'Modern Gym Equipment',
    description:
      'Train across commercial cardio machines, pin-loaded strength stations, Olympic lifting racks, and free weights.',
  },
  {
    key: 'coaching',
    title: 'Professional Coaching',
    description:
      'Work alongside certified coaches focused on safe form, structured programming, and steady athletic progress.',
  },
  {
    key: 'classes',
    title: 'Structured Group Classes',
    description:
      'Join scheduled HIIT, indoor cycling, functional strength, Olympic lifting, core, and mobility sessions.',
  },
  {
    key: 'passes',
    title: 'Flexible Membership Passes',
    description:
      'Choose passes built around your schedule, from single-day guest entry to all-inclusive annual access.',
  },
  {
    key: 'digital',
    title: 'Digital QR Turnstile Access',
    description:
      'Check in quickly using your permanent GymCore optical QR membership pass with audited visit history.',
  },
  {
    key: 'tracking',
    title: 'Progress & Workout Tracking',
    description:
      'Follow custom training routines, log working sets, and monitor body measurements in your member portal.',
  },
];

function LandingIcon({ name, size = 20 }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };

  switch (name) {
    case 'equipment':
      return (
        <svg {...common}>
          <path d="M6 5v14M18 5v14M3 8v8M21 8v8M6 12h12" />
        </svg>
      );
    case 'coaching':
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="5" />
          <path d="M3 21a9 9 0 0 1 18 0" />
        </svg>
      );
    case 'classes':
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    case 'passes':
      return (
        <svg {...common}>
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <line x1="2" y1="10" x2="22" y2="10" />
        </svg>
      );
    case 'digital':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <path d="M14 14h3v3h-3zM17 17h4v4h-4zM21 14v.01" />
        </svg>
      );
    case 'tracking':
      return (
        <svg {...common}>
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
          <polyline points="16 7 22 7 22 13" />
        </svg>
      );
    case 'arrowRight':
      return (
        <svg {...common}>
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        </svg>
      );
    case 'login':
      return (
        <svg {...common}>
          <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
          <polyline points="10 17 15 12 10 7" />
          <line x1="15" y1="12" x2="3" y2="12" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case 'mapPin':
      return (
        <svg {...common}>
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      );
    case 'phone':
      return (
        <svg {...common}>
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      );
    case 'mail':
      return (
        <svg {...common}>
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      );
    case 'check':
      return (
        <svg {...common} strokeWidth={2.4}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
      );
    case 'minus':
      return (
        <svg {...common}>
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      );
    case 'menu':
      return (
        <svg {...common}>
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      );
    case 'close':
      return (
        <svg {...common}>
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      );
    default:
      return null;
  }
}

function getClassCategory(cls) {
  const lower = (cls?.name || '').toLowerCase();
  if (lower.includes('yoga') || lower.includes('mobility')) return 'Yoga & Mobility';
  if (lower.includes('hiit')) return 'HIIT';
  if (lower.includes('spin') || lower.includes('cadence')) return 'Cycling';
  if (lower.includes('olympic')) return 'Olympic Lifting';
  if (lower.includes('core') || lower.includes('abdominal')) return 'Core';
  return 'Strength';
}

function resolveClassImage(cls) {
  if (cls?.image_url) return cls.image_url;
  const lower = (cls?.name || '').toLowerCase();
  if (lower.includes('yoga') || lower.includes('mobility')) return '/classes/yoga.jpg';
  if (lower.includes('hiit')) return '/classes/hiit.jpg';
  if (lower.includes('olympic')) return '/classes/olympic.jpg';
  if (lower.includes('core') || lower.includes('abdominal')) return '/classes/core.jpg';
  if (lower.includes('spin') || lower.includes('cadence')) return '/classes/spin.jpg';
  return '/classes/strength.jpg';
}

function formatClassSchedule(cls) {
  if (!cls?.start_time) return 'Schedule available at reception';
  const start = new Date(cls.start_time);
  if (Number.isNaN(start.getTime())) return 'Schedule available at reception';

  const dateLabel = start.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const startLabel = start.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  if (cls.end_time) {
    const end = new Date(cls.end_time);
    if (!Number.isNaN(end.getTime())) {
      const endLabel = end.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      });
      return `${dateLabel} · ${startLabel} – ${endLabel}`;
    }
  }
  return `${dateLabel} · ${startLabel}`;
}

function formatAccessHoursType(accessType) {
  const map = {
    all_day: 'All-Day Facility Access',
    off_peak: 'Off-Peak Hours Access',
    morning: 'Morning Session Access',
    evening: 'Evening Session Access',
  };
  return map[accessType] || 'Full Facility Access';
}

function getTrainerInitials(name) {
  if (!name) return 'TG';
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function resolvePublicMediaUrl(url) {
  if (!url) return null;
  if (url.startsWith('/storage/')) {
    const apiOrigin = apiClient.baseUrl.replace(/\/api\/?$/, '');
    return `${apiOrigin}${url}`;
  }
  return url;
}

function TrainerPortrait({ trainer }) {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedAvatar = resolvePublicMediaUrl(trainer?.avatar);

  if (!resolvedAvatar || imgFailed) {
    return (
      <div className="tigat-trainer-monogram" aria-hidden="true">
        {getTrainerInitials(trainer?.name)}
      </div>
    );
  }

  return (
    <img
      src={resolvedAvatar}
      alt={trainer.name}
      onError={() => setImgFailed(true)}
    />
  );
}

export default function LandingPage({ onMemberLogin }) {
  const [landingData, setLandingData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [activeNav, setActiveNav] = useState('home');
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [classCategoryFilter, setClassCategoryFilter] = useState('All');

  // Load live public data from Laravel API
  useEffect(() => {
    let ignore = false;

    apiClient
      .getPublicLanding()
      .then((res) => {
        if (!ignore && res?.data) {
          setLandingData(res.data);
          setLoadError(false);
        }
      })
      .catch(() => {
        if (!ignore) {
          setLoadError(true);
        }
      })
      .finally(() => {
        if (!ignore) {
          setIsLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  // Track sticky header elevation & active section on scroll
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);

      const sectionIds = ['home', 'about', 'facilities', 'classes', 'plans', 'contact'];
      const offset = 130;
      let current = 'home';

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= offset) {
          current = id;
        }
      }
      setActiveNav(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = useCallback((sectionId) => {
    setMobileMenuOpen(false);
    setActiveNav(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const plans = Array.isArray(landingData?.membership_plans) ? landingData.membership_plans : [];
  const classes = Array.isArray(landingData?.fitness_classes) ? landingData.fitness_classes : [];
  const trainers = Array.isArray(landingData?.trainers) ? landingData.trainers : [];
  const facilityStats = landingData?.facilities || null;
  const contact = resolveLandingContact(landingData?.contact || null);

  // Derive available categories dynamically from live classes
  const classCategories = ['All'];
  classes.forEach((cls) => {
    const cat = getClassCategory(cls);
    if (!classCategories.includes(cat)) {
      classCategories.push(cat);
    }
  });

  const visibleClasses =
    classCategoryFilter === 'All'
      ? classes
      : classes.filter((cls) => getClassCategory(cls) === classCategoryFilter);

  // Determine highest-value featured plan index dynamically from live plan capabilities
  const featuredPlanId = (() => {
    const comprehensive = plans.filter((p) => p.has_trainer_access && p.has_class_access);
    if (comprehensive.length > 0) {
      return comprehensive[0].id;
    }
    const classEnabled = plans.filter((p) => p.has_class_access);
    return classEnabled.length > 0 ? classEnabled[0].id : null;
  })();

  const facilityZones = [
    {
      title: 'Strength & Machine Floor',
      tag: facilityStats?.categories?.strength
        ? `${facilityStats.categories.strength} Operational Stations`
        : 'Biomechanics & Resistance',
      description:
        'Commercial pin-loaded and plate-loaded machines from Technogym, Life Fitness, and Hammer Strength engineered for targeted hypertrophy.',
      image: '/classes/strength.jpg',
    },
    {
      title: 'Olympic & Free Weights',
      tag: facilityStats?.categories?.free_weights
        ? `${facilityStats.categories.free_weights} Free-Weight Setups`
        : 'Barbells, Racks & Dumbbells',
      description:
        'Dedicated power racks, Eleiko Olympic barbells, calibrated plates, adjustable benches, and heavy dumbbell racks.',
      image: '/classes/olympic.jpg',
    },
    {
      title: 'Cardio Conditioning Zone',
      tag: facilityStats?.categories?.cardio
        ? `${facilityStats.categories.cardio} Conditioning Units`
        : 'Endurance & Heart-Rate Floor',
      description:
        'Commercial treadmills, elliptical cross-trainers, Concept2 rowers, SkiErgs, assault air bikes, and stair climbers.',
      image: '/gym-bg.jpg',
    },
    {
      title: 'Functional & Coaching Turf',
      tag: facilityStats?.categories?.functional || facilityStats?.categories?.recovery
        ? `${(facilityStats?.categories?.functional || 0) + (facilityStats?.categories?.recovery || 0)} Turf & Recovery Assets`
        : 'Athletic Turf & Mobility',
      description:
        'Dedicated coaching zone equipped with battle ropes, plyo boxes, kettlebells, TRX suspension rigs, and recovery mobility tools.',
      image: '/classes/hiit.jpg',
    },
  ];

  return (
    <div id="tigat-landing-root" className="tigat-landing-root">
      {/* ─── A. NAVIGATION BAR ────────────────────────────────────────── */}
      <header className={`tigat-nav-wrap ${isScrolled ? 'scrolled' : ''}`}>
        <div className="tigat-landing-container tigat-nav-inner">
          <button
            type="button"
            className="tigat-nav-brand"
            onClick={() => scrollToSection('home')}
            aria-label="TIGAT GYM Home"
          >
            <LandingBrandLogo showSubtext={true} />
          </button>

          <nav aria-label="Primary navigation">
            <ul className="tigat-nav-links">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`tigat-nav-link ${activeNav === item.id ? 'active' : ''}`}
                    onClick={() => scrollToSection(item.id)}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="tigat-nav-actions">
            <button
              type="button"
              className="tl-btn tl-btn-primary tl-btn-sm tl-nav-login-btn"
              onClick={onMemberLogin}
            >
              <LandingIcon name="login" size={16} />
              <span>
                <span className="tl-login-prefix">Member </span>Login
              </span>
            </button>

            <button
              type="button"
              className="tigat-mobile-toggle"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              <LandingIcon name={mobileMenuOpen ? 'close' : 'menu'} size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="tigat-mobile-drawer" role="dialog" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`tigat-nav-link ${activeNav === item.id ? 'active' : ''}`}
              onClick={() => scrollToSection(item.id)}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            className="tl-btn tl-btn-primary"
            style={{ width: '100%', marginTop: 6 }}
            onClick={() => {
              setMobileMenuOpen(false);
              onMemberLogin();
            }}
          >
            <LandingIcon name="login" size={16} />
            <span>Member Login</span>
          </button>
        </div>
      )}

      {/* ─── B. HERO SECTION ──────────────────────────────────────────── */}
      <section id="home" className="tigat-hero">
        <div className="tigat-hero-media" aria-hidden="true">
          <img src="/gym-bg.jpg" alt="" />
        </div>
        <div className="tigat-hero-overlay" aria-hidden="true" />

        <div className="tigat-landing-container tigat-hero-grid">
          <div className="tigat-hero-content">
            <div className="tigat-hero-badge">
              <span className="tigat-hero-badge-dot" />
              <span>
                {siteConfig.brandName} · Kombolcha · {siteConfig.tagline}
              </span>
            </div>

            <h1 className="tigat-hero-title">
              BUILD YOUR STRENGTH.
              <span className="accent">TRANSFORM YOUR LIFE.</span>
            </h1>

            <p className="tigat-hero-subtitle">
              Welcome to {siteConfig.brandName} — an athletic strength and performance training club
              combining commercial-grade equipment, coach-led group classes, and seamless digital
              membership access powered by GymCore.
            </p>

            <div className="tigat-hero-ctas">
              <button
                type="button"
                className="tl-btn tl-btn-primary"
                onClick={() => scrollToSection('plans')}
              >
                <span>Explore Membership Plans</span>
                <LandingIcon name="arrowRight" size={17} />
              </button>

              <button
                type="button"
                className="tl-btn tl-btn-outline"
                onClick={() => scrollToSection('facilities')}
              >
                <span>Discover Our Facilities</span>
              </button>
            </div>
          </div>

          {/* Live Club Snapshot Bar (backed strictly by database aggregates) */}
          {!isLoading && !loadError && (
            <div className="tigat-hero-metrics" aria-label="Club overview metrics">
              <div className="tigat-metric-cell">
                <span className="tigat-metric-val">
                  {plans.length}
                  <span>+</span>
                </span>
                <span className="tigat-metric-label">Active Plans</span>
              </div>

              <div className="tigat-metric-cell">
                <span className="tigat-metric-val">
                  {classes.length}
                  <span>+</span>
                </span>
                <span className="tigat-metric-label">Group Classes</span>
              </div>

              <div className="tigat-metric-cell">
                <span className="tigat-metric-val">
                  {facilityStats?.operational_equipment_count || 0}
                  <span>+</span>
                </span>
                <span className="tigat-metric-label">Pro Machines & Gear</span>
              </div>

              <div className="tigat-metric-cell">
                <span className="tigat-metric-val">
                  {facilityStats?.training_zones_count || 4}
                </span>
                <span className="tigat-metric-label">Training Zones</span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ─── C. ABOUT TIGAT GYM ───────────────────────────────────────── */}
      <section id="about" className="tigat-section tigat-section-charcoal">
        <div className="tigat-landing-container">
          <div className="tigat-about-grid">
            <div className="tigat-about-visual">
              <div className="tigat-about-main-photo">
                <img
                  src="/classes/core.jpg"
                  alt="Personal trainer guiding an athlete during floor training at TIGAT GYM"
                />
                <div className="tigat-about-crest-badge">
                  <img src="/tigat-logo.png" alt="TIGAT GYM Emblem" />
                  <span>Fitness For Life</span>
                </div>
              </div>
              <div className="tigat-about-inset-photo">
                <img
                  src="/classes/olympic.jpg"
                  alt="Olympic barbell deadlift setup on the TIGAT GYM floor"
                />
              </div>
            </div>

            <div>
              <div className="tigat-eyebrow">About TIGAT GYM</div>
              <h2 className="tigat-h2">
                DISCIPLINED TRAINING. <span>ELEVATED ENVIRONMENT.</span>
              </h2>
              <p className="tigat-lead" style={{ marginBottom: 16 }}>
                TIGAT GYM was built around a clear mission: provide serious training infrastructure,
                knowledgeable coaching, and an energetic community where every athlete can progress
                safely and consistently.
              </p>
              <p className="tigat-lead">
                From heavy barbell platforms and selectorized strength bays to high-cadence studios
                and digital QR check-in, every detail is structured so you can focus entirely on
                your session.
              </p>

              <div className="tigat-about-pillars">
                <div className="tigat-about-pillar">
                  <strong>Purpose-Built Floor</strong>
                  <span>Organized bays for lifting, cardio conditioning, and recovery.</span>
                </div>
                <div className="tigat-about-pillar">
                  <strong>Coach-Led Structure</strong>
                  <span>Personalized routines, class instruction, and technique guidance.</span>
                </div>
                <div className="tigat-about-pillar">
                  <strong>Digital Convenience</strong>
                  <span>Instant QR pass entry, workout logs, and class reservations.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── D. WHY CHOOSE US ─────────────────────────────────────────── */}
      <section id="why-choose-us" className="tigat-section">
        <div className="tigat-landing-container">
          <div className="tigat-section-head centered">
            <div className="tigat-eyebrow">Why Choose Us</div>
            <h2 className="tigat-h2">
              DESIGNED FOR REAL <span>PERFORMANCE</span>
            </h2>
            <p className="tigat-lead">
              Every zone, coaching workflow, and member tool inside TIGAT GYM works together to help
              you train smarter and stay consistent.
            </p>
          </div>

          <div className="tigat-why-grid">
            {WHY_CHOOSE_ITEMS.map((item) => (
              <article key={item.key} className="tigat-why-card">
                <div className="tigat-why-icon">
                  <LandingIcon name={item.key} size={22} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ─── E. FACILITIES & TRAINING ZONES ───────────────────────────── */}
      <section id="facilities" className="tigat-section tigat-section-charcoal">
        <div className="tigat-landing-container">
          <div className="tigat-section-head">
            <div className="tigat-eyebrow">Facilities</div>
            <h2 className="tigat-h2">
              EXPLORE OUR <span>TRAINING ZONES</span>
            </h2>
            <p className="tigat-lead">
              Thoughtfully separated performance areas equipped for strength athletes, cardio
              endurance, Olympic lifting, and functional conditioning.
            </p>
          </div>

          <div className="tigat-facilities-grid">
            {facilityZones.map((zone) => (
              <article key={zone.title} className="tigat-facility-card">
                <img src={zone.image} alt={zone.title} className="tigat-facility-img" />
                <div className="tigat-facility-scrim" aria-hidden="true" />
                <div className="tigat-facility-body">
                  <span className="tigat-facility-tag">{zone.tag}</span>
                  <h3>{zone.title}</h3>
                  <p>{zone.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ─── F. GROUP CLASSES (LIVE DATABASE DATA) ────────────────────── */}
      <section id="classes" className="tigat-section">
        <div className="tigat-landing-container">
          <div className="tigat-classes-toolbar">
            <div className="tigat-section-head">
              <div className="tigat-eyebrow">Group Classes</div>
              <h2 className="tigat-h2">
                UPCOMING <span>STUDIO SESSIONS</span>
              </h2>
              <p className="tigat-lead">
                Live class schedule synced directly from TIGAT GYM. Sign in through the Member
                Portal to reserve your spot.
              </p>
            </div>

            {classes.length > 0 && classCategories.length > 2 && (
              <div className="tigat-filter-pills" role="tablist" aria-label="Filter group classes">
                {classCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={classCategoryFilter === cat}
                    className={`tigat-filter-pill ${classCategoryFilter === cat ? 'active' : ''}`}
                    onClick={() => setClassCategoryFilter(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {isLoading ? (
            <div className="tigat-classes-grid">
              {[1, 2, 3].map((i) => (
                <div key={i} className="tigat-class-card" style={{ padding: 20, gap: 14 }}>
                  <div className="tigat-skeleton" style={{ height: 165, width: '100%' }} />
                  <div className="tigat-skeleton" style={{ height: 24, width: '70%' }} />
                  <div className="tigat-skeleton" style={{ height: 38, width: '100%' }} />
                  <div className="tigat-skeleton" style={{ height: 36, width: '100%' }} />
                </div>
              ))}
            </div>
          ) : visibleClasses.length === 0 ? (
            <div className="tigat-empty-panel">
              {loadError
                ? 'Live class schedule is temporarily unavailable right now. Please refresh or contact reception for today’s sessions.'
                : 'No upcoming group classes are scheduled at the moment. Please check back soon or speak with our front desk team.'}
            </div>
          ) : (
            <div className="tigat-classes-grid">
              {visibleClasses.map((cls) => {
                const category = getClassCategory(cls);
                const priceLabel =
                  Number(cls.price) > 0
                    ? `${Number(cls.price).toLocaleString()} ${cls.currency || 'ETB'}`
                    : 'Included / Free';

                return (
                  <article key={cls.id} className="tigat-class-card">
                    <div className="tigat-class-thumb">
                      <img src={resolveClassImage(cls)} alt={cls.name} />
                      <div className="tigat-class-thumb-overlay" aria-hidden="true" />
                      <div className="tigat-class-badges">
                        <span className="tigat-class-cat-pill">{category}</span>
                        <span className="tigat-class-price-pill">{priceLabel}</span>
                      </div>
                    </div>

                    <div className="tigat-class-body">
                      <h3 className="tigat-class-title">{cls.name}</h3>
                      {cls.description && <p className="tigat-class-desc">{cls.description}</p>}

                      <div className="tigat-class-meta">
                        <div className="tigat-class-meta-row">
                          <span className="tigat-class-meta-item">
                            <LandingIcon name="clock" size={14} />
                            <span>{formatClassSchedule(cls)}</span>
                          </span>
                        </div>
                        <div className="tigat-class-meta-row">
                          <span className="tigat-class-meta-item">
                            <LandingIcon name="mapPin" size={14} />
                            <span>{cls.room || 'Main Studio'}</span>
                          </span>
                          <span className={`tigat-spots-badge ${cls.is_full ? 'full' : ''}`}>
                            {cls.is_full
                              ? 'Class Full'
                              : `${cls.spots_remaining} of ${cls.capacity} spots`}
                          </span>
                        </div>
                        {cls.trainer_name && (
                          <div className="tigat-class-meta-row">
                            <span className="tigat-class-meta-item">
                              <LandingIcon name="coaching" size={14} />
                              <span>Coach: {cls.trainer_name}</span>
                            </span>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        className="tl-btn tl-btn-outline tl-btn-sm"
                        style={{ width: '100%' }}
                        onClick={onMemberLogin}
                      >
                        <span>Book in Member Portal</span>
                        <LandingIcon name="arrowRight" size={15} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ─── G. MEMBERSHIP PLANS (LIVE DATABASE DATA) ─────────────────── */}
      <section id="plans" className="tigat-section tigat-section-charcoal">
        <div className="tigat-landing-container">
          <div className="tigat-section-head centered">
            <div className="tigat-eyebrow">Membership Plans</div>
            <h2 className="tigat-h2">
              CHOOSE YOUR <span>PASS</span>
            </h2>
            <p className="tigat-lead">
              Live membership tiers directly from our system. Visit reception in person to activate
              a new membership or sign in to manage your existing pass.
            </p>
          </div>

          {isLoading ? (
            <div className="tigat-plans-grid">
              {[1, 2, 3].map((i) => (
                <div key={i} className="tigat-plan-card">
                  <div className="tigat-skeleton" style={{ height: 22, width: '40%' }} />
                  <div className="tigat-skeleton" style={{ height: 32, width: '75%' }} />
                  <div className="tigat-skeleton" style={{ height: 42, width: '55%' }} />
                  <div className="tigat-skeleton" style={{ height: 96, width: '100%' }} />
                  <div className="tigat-skeleton" style={{ height: 42, width: '100%' }} />
                </div>
              ))}
            </div>
          ) : plans.length === 0 ? (
            <div className="tigat-empty-panel">
              {loadError
                ? 'Live membership plans are temporarily unavailable right now. Please contact our front desk for current rates.'
                : 'No active membership plans are published right now. Please visit reception for current options.'}
            </div>
          ) : (
            <div className="tigat-plans-grid">
              {plans.map((plan) => {
                const isFeatured = plan.id === featuredPlanId;

                return (
                  <article
                    key={plan.id}
                    className={`tigat-plan-card ${isFeatured ? 'featured' : ''}`}
                  >
                    {isFeatured && <span className="tigat-plan-badge">All-Inclusive Tier</span>}

                    <span className="tigat-plan-duration">{plan.duration_label}</span>
                    <h3 className="tigat-plan-name">{plan.name}</h3>

                    <div className="tigat-plan-price-row">
                      <span className="tigat-plan-price">
                        {Number(plan.price).toLocaleString()}
                      </span>
                      <span className="tigat-plan-currency">{plan.currency || 'ETB'}</span>
                    </div>

                    {plan.description && <p className="tigat-plan-desc">{plan.description}</p>}

                    <ul className="tigat-plan-features">
                      <li className="tigat-plan-feature">
                        <span className="tigat-plan-feature-icon">
                          <LandingIcon name="check" size={16} />
                        </span>
                        <span>{formatAccessHoursType(plan.access_hours_type)}</span>
                      </li>

                      <li className={`tigat-plan-feature ${plan.has_class_access ? '' : 'muted'}`}>
                        <span className="tigat-plan-feature-icon">
                          <LandingIcon name={plan.has_class_access ? 'check' : 'minus'} size={16} />
                        </span>
                        <span>
                          {plan.has_class_access
                            ? plan.max_class_bookings
                              ? `Up to ${plan.max_class_bookings} group class bookings`
                              : 'Unlimited group fitness classes'
                            : 'Group classes booked separately'}
                        </span>
                      </li>

                      <li className={`tigat-plan-feature ${plan.has_trainer_access ? '' : 'muted'}`}>
                        <span className="tigat-plan-feature-icon">
                          <LandingIcon
                            name={plan.has_trainer_access ? 'check' : 'minus'}
                            size={16}
                          />
                        </span>
                        <span>
                          {plan.has_trainer_access
                            ? 'Personal trainer consultation included'
                            : 'Optional 1-on-1 personal coaching'}
                        </span>
                      </li>
                    </ul>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <button
                        type="button"
                        className={`tl-btn tl-btn-sm ${isFeatured ? 'tl-btn-primary' : 'tl-btn-outline'}`}
                        style={{ width: '100%' }}
                        onClick={onMemberLogin}
                      >
                        <span>Member Portal Login</span>
                        <LandingIcon name="arrowRight" size={15} />
                      </button>
                      <button
                        type="button"
                        className="tigat-footer-link"
                        style={{ textAlign: 'center', fontSize: 12 }}
                        onClick={() => scrollToSection('contact')}
                      >
                        Inquire at Reception
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ─── H. MEET OUR TRAINERS (ONLY WHEN SUITABLE ACTIVE DATA EXISTS) */}
      {trainers.length > 0 && (
        <section id="trainers" className="tigat-section">
          <div className="tigat-landing-container">
            <div className="tigat-section-head centered">
              <div className="tigat-eyebrow">Coaching Team</div>
              <h2 className="tigat-h2">
                MEET OUR <span>TRAINERS</span>
              </h2>
              <p className="tigat-lead">
                Dedicated floor coaches committed to safe mechanics, measurable progress, and
                accountability.
              </p>
            </div>

            {trainers.length === 1 ? (
              <article className="tigat-trainer-spotlight">
                <div className="tigat-trainer-media">
                  <TrainerPortrait trainer={trainers[0]} />
                </div>
                <div className="tigat-trainer-info">
                  <span className="tigat-trainer-spec">{trainers[0].specialization}</span>
                  <h3 className="tigat-trainer-name">{trainers[0].name}</h3>
                  {trainers[0].bio && <p className="tigat-trainer-bio">{trainers[0].bio}</p>}
                  <div className="tigat-trainer-meta">
                    <span>Availability: {trainers[0].shift_label}</span>
                    {trainers[0].certifications && (
                      <span>· Certifications: {trainers[0].certifications}</span>
                    )}
                  </div>
                </div>
              </article>
            ) : (
              <div className="tigat-trainers-grid">
                {trainers.map((trainer) => (
                  <article key={trainer.id} className="tigat-trainer-card">
                    <div className="tigat-trainer-media">
                      <TrainerPortrait trainer={trainer} />
                    </div>
                    <div className="tigat-trainer-info">
                      <span className="tigat-trainer-spec">{trainer.specialization}</span>
                      <h3 className="tigat-trainer-name" style={{ fontSize: 22 }}>
                        {trainer.name}
                      </h3>
                      {trainer.bio && (
                        <p className="tigat-trainer-bio" style={{ fontSize: 13.5 }}>
                          {trainer.bio}
                        </p>
                      )}
                      <div className="tigat-trainer-meta">
                        <span>{trainer.shift_label}</span>
                        {trainer.certifications && <span>· {trainer.certifications}</span>}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ─── I. CONTACT & FOOTER ──────────────────────────────────────── */}
      <section
        id="contact"
        className={`tigat-section ${trainers.length > 0 ? 'tigat-section-charcoal' : ''}`}
      >
        <div className="tigat-landing-container">
          <div className="tigat-section-head">
            <div className="tigat-eyebrow">Contact Us</div>
            <h2 className="tigat-h2">
              VISIT <span>TIGAT GYM</span>
            </h2>
            <p className="tigat-lead">
              Ready to tour the gym floor or activate a membership pass? Reach our front desk team
              directly or sign in if you already have a GymCore account.
            </p>
          </div>

          <div className="tigat-contact-grid">
            <div className="tigat-contact-cards">
              <div className="tigat-contact-item">
                <div className="tigat-contact-icon">
                  <LandingIcon name="mapPin" size={19} />
                </div>
                <span className="tigat-contact-label">Location</span>
                <span className="tigat-contact-value">{contact.address}</span>
                <span className="tigat-contact-sub">In-person club tours & reception desk</span>
              </div>

              <div className="tigat-contact-item">
                <div className="tigat-contact-icon">
                  <LandingIcon name="phone" size={19} />
                </div>
                <span className="tigat-contact-label">Front Desk Phone</span>
                <a
                  href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                  className="tigat-contact-value"
                >
                  {contact.phone}
                </a>
                <span className="tigat-contact-sub">Membership & class inquiries</span>
              </div>

              <div className="tigat-contact-item">
                <div className="tigat-contact-icon">
                  <LandingIcon name="mail" size={19} />
                </div>
                <span className="tigat-contact-label">Support Email</span>
                <a href={`mailto:${contact.email}`} className="tigat-contact-value">
                  {contact.email}
                </a>
                <span className="tigat-contact-sub">Official receipts & member support</span>
              </div>

              <div className="tigat-contact-item">
                <div className="tigat-contact-icon">
                  <LandingIcon name="clock" size={19} />
                </div>
                <span className="tigat-contact-label">Opening Hours</span>
                <span className="tigat-contact-value">
                  {contact.openingHours || 'Confirm Daily Hours at Reception'}
                </span>
                <span className="tigat-contact-sub">
                  {contact.openingHours
                    ? 'Floor & studio schedule'
                    : 'All-day, morning, evening, and off-peak passes available'}
                </span>
              </div>
            </div>

            <div className="tigat-visit-panel">
              <div>
                <h3>Activate Your Membership at Reception</h3>
                <p>
                  New memberships are registered in person at the TIGAT GYM front desk so our
                  receptionists can issue your permanent QR access pass and match you with your
                  training program right away.
                </p>

                {contact.socialLinks && contact.socialLinks.length > 0 && (
                  <div className="tigat-social-row" aria-label="Social media accounts">
                    {contact.socialLinks.map((social) => (
                      <a
                        key={social.platform}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tigat-social-link"
                      >
                        <span>{social.label}</span>
                        <LandingIcon name="arrowRight" size={13} />
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <button type="button" className="tl-btn tl-btn-primary" onClick={onMemberLogin}>
                  <LandingIcon name="login" size={16} />
                  <span>Already a Member? Login</span>
                </button>
                <a href={`mailto:${contact.email}`} className="tl-btn tl-btn-outline">
                  <LandingIcon name="mail" size={16} />
                  <span>Email Front Desk</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="tigat-footer">
        <div className="tigat-landing-container tigat-footer-inner">
          <LandingBrandLogo showSubtext={false} />

          <div className="tigat-footer-links">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="tigat-footer-link"
                onClick={() => scrollToSection(item.id)}
              >
                {item.label}
              </button>
            ))}
            <button type="button" className="tigat-footer-link" onClick={onMemberLogin}>
              Member Login
            </button>
          </div>

          <div className="tigat-footer-copy">
            © {new Date().getFullYear()} {siteConfig.brandName} · Powered by GymCore
          </div>
        </div>
      </footer>
    </div>
  );
}
