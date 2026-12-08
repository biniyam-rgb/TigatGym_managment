import { useState, useEffect } from 'react';
import apiClient from '../services/api';

const AUDIT_PAGE_SIZE = 10;

const CATEGORY_FILTERS = [
  { id: 'all', label: 'All Events' },
  { id: 'auth', label: 'Login Events' },
  { id: 'system', label: 'System Actions' },
  { id: 'failed', label: 'Failed / Denied' },
];

/** Classify an audit action string into badge tone, icon type, and status pill. */
function getActionMeta(action = '') {
  const lower = String(action).toLowerCase();

  if (
    lower.includes('failed') ||
    lower.includes('blocked') ||
    lower.includes('denied') ||
    lower.includes('error')
  ) {
    return { tone: 'danger', kind: 'alert', statusLabel: lower.includes('denied') ? 'Denied' : 'Failed', isSuccess: false };
  }

  if (lower.includes('logout')) {
    return { tone: 'info', kind: 'logout', statusLabel: 'Success', isSuccess: true };
  }

  if (lower.includes('login')) {
    return { tone: 'success', kind: 'login', statusLabel: 'Success', isSuccess: true };
  }

  if (
    lower.includes('deleted') ||
    lower.includes('cancelled') ||
    lower.includes('suspended') ||
    lower.includes('deactivated')
  ) {
    return { tone: 'warning', kind: 'shield', statusLabel: 'Success', isSuccess: true };
  }

  if (
    lower.includes('updated') ||
    lower.includes('transferred') ||
    lower.includes('check_out') ||
    lower.includes('toggled')
  ) {
    return { tone: 'info', kind: 'edit', statusLabel: 'Success', isSuccess: true };
  }

  return { tone: 'success', kind: 'activity', statusLabel: 'Success', isSuccess: true };
}

/** Build compact page numbers like [1, 2, 3, '...', 18] matching table pagination. */
function buildPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) pages.push('ellipsis-left');
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  if (end < totalPages - 1) pages.push('ellipsis-right');
  pages.push(totalPages);

  return pages;
}

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SY';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function ActorAvatar({ user }) {
  const [imgFailed, setImgFailed] = useState(false);
  const avatarSrc = !imgFailed && user?.avatar ? user.avatar : null;

  if (avatarSrc) {
    return (
      <img
        src={avatarSrc}
        alt={user.name || 'User'}
        className="audit-actor-avatar-img"
        onError={() => setImgFailed(true)}
      />
    );
  }

  return (
    <span className="audit-actor-avatar-fallback" aria-hidden="true">
      {getInitials(user?.name)}
    </span>
  );
}

function AuditIcon({ name, size = 18 }) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
  };

  switch (name) {
    case 'clipboard':
      return (
        <svg {...props}>
          <rect x="8" y="2" width="8" height="4" rx="1" />
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <path d="M9 12h6" />
          <path d="M9 16h4" />
        </svg>
      );
    case 'users':
      return (
        <svg {...props}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case 'login':
      return (
        <svg {...props}>
          <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
          <polyline points="10 17 15 12 10 7" />
          <line x1="15" y1="12" x2="3" y2="12" />
        </svg>
      );
    case 'logout':
      return (
        <svg {...props}>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      );
    case 'settings':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case 'filter':
      return (
        <svg {...props} strokeWidth="2.2">
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
        </svg>
      );
    case 'search':
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      );
    case 'close':
      return (
        <svg {...props}>
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      );
    case 'refresh':
      return (
        <svg {...props}>
          <polyline points="23 4 23 10 17 10" />
          <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
        </svg>
      );
    case 'check':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case 'alert':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      );
    case 'shield':
      return (
        <svg {...props}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      );
    case 'edit':
      return (
        <svg {...props}>
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      );
  }
}

export default function AuditLogViewer() {
  const [logs, setLogs] = useState([]);
  const [summary, setSummary] = useState({
    total_activities: 0,
    login_events: 0,
    system_actions: 0,
    success_rate: 100,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [category, setCategory] = useState('all');
  const [dateRange, setDateRange] = useState('all');
  const [page, setPage] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [reloadTick, setReloadTick] = useState(0);

  // Debounce free-text search input (250ms) matching MemberDirectory pattern
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === debouncedSearch) return undefined;

    const timer = setTimeout(() => {
      setIsLoading(true);
      setDebouncedSearch(trimmed);
      setPage(1);
      setPageInput('1');
    }, 250);

    return () => clearTimeout(timer);
  }, [searchInput, debouncedSearch]);

  useEffect(() => {
    let ignore = false;

    apiClient.getAuditLogs({
      search: debouncedSearch,
      category,
      date_range: dateRange,
      page,
      per_page: AUDIT_PAGE_SIZE,
    })
      .then((res) => {
        if (ignore) return;
        const rows = Array.isArray(res?.data) ? res.data.slice(0, AUDIT_PAGE_SIZE) : [];
        const lastPage = Math.max(1, res?.last_page || 1);
        const resolvedPage = Math.min(lastPage, Math.max(1, res?.current_page || page));
        setLogs(rows);
        setTotalPages(lastPage);
        setTotalCount(res?.total ?? rows.length);
        setPageInput(String(resolvedPage));
        if (res?.summary) {
          setSummary({
            total_activities: Number(res.summary.total_activities ?? res?.total ?? rows.length),
            login_events: Number(res.summary.login_events ?? 0),
            system_actions: Number(res.summary.system_actions ?? 0),
            success_rate: Number(res.summary.success_rate ?? 100),
          });
        }
        setIsLoading(false);
      })
      .catch((err) => {
        if (!ignore) {
          console.error('Failed to load audit logs:', err);
          setIsLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [debouncedSearch, category, dateRange, page, reloadTick]);

  const handleRefresh = () => {
    setIsLoading(true);
    setReloadTick((t) => t + 1);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    if (debouncedSearch !== '') {
      setIsLoading(true);
      setDebouncedSearch('');
      setPage(1);
      setPageInput('1');
    }
  };

  const handleCategoryChange = (nextCategory) => {
    if (nextCategory === category) return;
    setIsLoading(true);
    setCategory(nextCategory);
    setPage(1);
    setPageInput('1');
  };

  const handleDateRangeChange = (value) => {
    setIsLoading(true);
    setDateRange(value);
    setPage(1);
    setPageInput('1');
  };

  const handleResetFilters = () => {
    setIsLoading(true);
    setSearchInput('');
    setDebouncedSearch('');
    setCategory('all');
    setDateRange('all');
    setPage(1);
    setPageInput('1');
  };

  const goToPage = (targetPage) => {
    const clamped = Math.min(totalPages, Math.max(1, Math.trunc(targetPage)));
    setPageInput(String(clamped));
    if (clamped === page) return;
    setIsLoading(true);
    setPage(clamped);
  };

  const handleJumpSubmit = (e) => {
    e.preventDefault();
    const parsed = Number.parseInt(pageInput, 10);
    if (Number.isNaN(parsed)) {
      setPageInput(String(page));
      return;
    }
    goToPage(parsed);
  };

  const startEntry = totalCount === 0 ? 0 : (page - 1) * AUDIT_PAGE_SIZE + 1;
  const endEntry = Math.min(page * AUDIT_PAGE_SIZE, totalCount);
  const pageNumbers = buildPageNumbers(page, totalPages);
  const hasActiveFilters = Boolean(searchInput.trim() || category !== 'all' || dateRange !== 'all');

  const kpiCards = [
    {
      key: 'total',
      filterId: 'all',
      value: summary.total_activities.toLocaleString(),
      label: 'Total Activities',
      icon: 'users',
    },
    {
      key: 'logins',
      filterId: 'auth',
      value: summary.login_events.toLocaleString(),
      label: 'Login Events',
      icon: 'login',
    },
    {
      key: 'system',
      filterId: 'system',
      value: summary.system_actions.toLocaleString(),
      label: 'System Actions',
      icon: 'settings',
    },
    {
      key: 'rate',
      filterId: null,
      value: `${summary.success_rate}%`,
      label: 'Success Rate',
      icon: 'clock',
    },
  ];

  return (
    <div className="audit-log-section">
      {/* Header Hero Banner */}
      <div className="audit-hero-card">
        <div className="audit-hero-left">
          <div className="audit-hero-icon">
            <AuditIcon name="clipboard" size={22} />
          </div>
          <div>
            <h2 className="audit-hero-title">Activity Logs</h2>
            <p className="audit-hero-subtitle">Track all system activities and user actions</p>
          </div>
        </div>

        <div className="audit-hero-controls">
          <button
            type="button"
            className="audit-refresh-btn"
            onClick={handleRefresh}
            title="Refresh Activity Logs"
            aria-label="Refresh Activity Logs"
          >
            <AuditIcon name="refresh" size={15} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="audit-kpi-grid">
        {kpiCards.map((card) => {
          const isInteractive = Boolean(card.filterId);
          const isActive = card.filterId && category === card.filterId;
          return (
            <button
              key={card.key}
              type="button"
              className={`audit-kpi-card ${isInteractive ? 'is-interactive' : ''} ${isActive ? 'is-selected' : ''}`}
              onClick={isInteractive ? () => handleCategoryChange(card.filterId) : undefined}
              disabled={!isInteractive}
            >
              <div className="audit-kpi-icon-box">
                <AuditIcon name={card.icon} size={22} />
              </div>
              <div className="audit-kpi-copy">
                <div className="audit-kpi-value">{card.value}</div>
                <div className="audit-kpi-label">{card.label}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Search & Filter Controls Toolbar (matching Members & Trainers pattern) */}
      <div className="gymflow-controls-bar audit-controls-bar">
        <div className="search-bar-wrapper" style={{ flex: 1, position: 'relative' }}>
          <input
            type="text"
            className="form-input search-input-field"
            placeholder="Search by action, actor name, email, target model, or IP..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Search activity logs"
            style={{
              paddingLeft: 36,
              paddingRight: searchInput ? 34 : 14,
              width: '100%',
              height: 42,
              minHeight: 42,
              boxSizing: 'border-box',
              fontSize: 13.5,
              borderRadius: 8,
            }}
          />
          {searchInput && (
            <button
              type="button"
              onClick={handleClearSearch}
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--gym-text-muted, #94a3b8)',
                padding: '4px 6px',
                borderRadius: 4,
                lineHeight: 1,
                display: 'flex',
                alignItems: 'center',
              }}
              title="Clear search"
              aria-label="Clear search"
            >
              <AuditIcon name="close" size={14} />
            </button>
          )}
          <span
            className="search-bar-icon"
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              display: 'flex',
              alignItems: 'center',
              pointerEvents: 'none',
            }}
          >
            <AuditIcon name="search" size={15} />
          </span>
        </div>

        <button
          type="button"
          className={`gymflow-filter-btn ${showFilters || category !== 'all' || dateRange !== 'all' ? 'active' : ''}`}
          onClick={() => setShowFilters((prev) => !prev)}
          title="Toggle event type and timeframe filters"
        >
          <AuditIcon name="filter" size={15} />
          <span>FILTERS</span>
        </button>
      </div>

      {/* Collapsible Filter Dropdowns (matching MemberDirectory & TrainerManagement) */}
      {showFilters && (
        <div className="gymflow-expanded-filters audit-expanded-filters">
          <div className="filter-group">
            <label htmlFor="audit-category-select">Event Type:</label>
            <select
              id="audit-category-select"
              className="gymflow-select"
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
            >
              {CATEGORY_FILTERS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="audit-date-range-select">Timeframe:</label>
            <select
              id="audit-date-range-select"
              className="gymflow-select"
              value={dateRange}
              onChange={(e) => handleDateRangeChange(e.target.value)}
            >
              <option value="all">All Time</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="audit-reset-filters-btn"
              onClick={handleResetFilters}
            >
              Reset Filters
            </button>
          )}
        </div>
      )}

      {/* Activity Logs Table Card */}
      <div className="table-wrapper audit-table-card">
        <table className="gym-table audit-activity-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Action</th>
              <th>Actor</th>
              <th>Target Model</th>
              <th>IP Address</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan="6" className="text-center py-4">
                  <span className="spinner"></span> Loading activity logs...
                </td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-4 text-muted">
                  No activity logs match your current search or filters.
                </td>
              </tr>
            ) : (
              logs.map((log) => {
                const meta = getActionMeta(log.action);
                return (
                  <tr key={log.id}>
                    <td className="audit-time-cell">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td>
                      <span className={`audit-action-pill tone-${meta.tone}`}>
                        <AuditIcon name={meta.kind} size={13} />
                        <span className="font-mono">{log.action}</span>
                      </span>
                    </td>
                    <td>
                      {log.user ? (
                        <div className="audit-actor-cell">
                          <ActorAvatar user={log.user} />
                          <div className="audit-actor-meta">
                            <strong>{log.user.name}</strong>
                            <span>{log.user.email}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="audit-actor-cell">
                          <ActorAvatar user={null} />
                          <div className="audit-actor-meta">
                            <strong>System / Anonymous</strong>
                            <span>Automated task</span>
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="audit-target-cell">
                      {log.auditable_type ? (
                        <span>
                          {log.auditable_type.split('\\').pop()} #{log.auditable_id}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="font-mono audit-ip-cell">{log.ip_address || '—'}</td>
                    <td>
                      <span className={`audit-status-pill ${meta.isSuccess ? 'is-success' : 'is-alert'}`}>
                        <AuditIcon name={meta.isSuccess ? 'check' : 'alert'} size={13} />
                        <span>{meta.statusLabel}</span>
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {/* Numbered Pagination + Direct Page Jump */}
        {totalCount > 0 && (
          <div className="equip-pagination-bar audit-pagination-bar">
            <span className="equip-pagination-info">
              Showing {startEntry} to {endEntry} of {totalCount} activities
            </span>

            <div className="equip-pagination-controls audit-pagination-controls">
              <button
                type="button"
                className="audit-page-nav-btn"
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
              >
                &lsaquo; Previous
              </button>

              <div className="audit-page-numbers">
                {pageNumbers.map((item) =>
                  typeof item === 'number' ? (
                    <button
                      key={item}
                      type="button"
                      className={`audit-page-num-btn ${item === page ? 'active' : ''}`}
                      onClick={() => goToPage(item)}
                      aria-current={item === page ? 'page' : undefined}
                    >
                      {item}
                    </button>
                  ) : (
                    <span key={item} className="audit-page-ellipsis" aria-hidden="true">
                      ...
                    </span>
                  )
                )}
              </div>

              <button
                type="button"
                className="audit-page-nav-btn"
                disabled={page >= totalPages}
                onClick={() => goToPage(page + 1)}
              >
                Next &rsaquo;
              </button>

              <form className="audit-page-jump-form" onSubmit={handleJumpSubmit}>
                <label htmlFor="audit-page-jump-input" className="audit-page-jump-label">
                  Go to
                </label>
                <input
                  id="audit-page-jump-input"
                  type="number"
                  min={1}
                  max={totalPages}
                  inputMode="numeric"
                  className="audit-page-input"
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  aria-label="Go to audit trail page number"
                />
                <button type="submit" className="btn-equip-page audit-page-go-btn">
                  Go
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
