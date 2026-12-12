import { useMemo } from 'react';

/**
 * Reusable granular permission selector for Owner and Admin staff provisioning modals.
 * Lets Owner configure Admin/Receptionist/Trainer permissions and lets Admin configure
 * Receptionist/Trainer permissions within the Admin's own grantable authority.
 */
export default function PermissionSelector({
  catalog = [],
  roleDefaults = {},
  grantableKeys = [],
  targetRole = 'receptionist',
  value = null,
  onChange,
  compact = false,
  disabled = false,
  isActorOwner = false,
}) {
  const normalizedRole = String(targetRole || 'member').toLowerCase();

  const relevantItems = useMemo(() => {
    return catalog.filter((item) => {
      const assignable = Array.isArray(item.assignable_roles) ? item.assignable_roles : [];
      const defaults = Array.isArray(item.default_roles) ? item.default_roles : [];
      const selected = Array.isArray(value) && value.includes(item.key);
      return assignable.includes(normalizedRole) || defaults.includes(normalizedRole) || selected;
    });
  }, [catalog, normalizedRole, value]);

  const grantableSet = useMemo(() => {
    if (isActorOwner) {
      return new Set(catalog.map((c) => c.key));
    }
    return new Set(Array.isArray(grantableKeys) ? grantableKeys : []);
  }, [catalog, grantableKeys, isActorOwner]);

  const roleDefaultKeys = useMemo(() => {
    const raw = roleDefaults?.[normalizedRole];
    if (Array.isArray(raw)) return raw;
    return relevantItems
      .filter((item) => Array.isArray(item.default_roles) && item.default_roles.includes(normalizedRole))
      .map((item) => item.key);
  }, [roleDefaults, normalizedRole, relevantItems]);

  const effectiveSelected = useMemo(() => {
    if (Array.isArray(value)) return value;
    return roleDefaultKeys;
  }, [value, roleDefaultKeys]);

  const selectedSet = useMemo(() => new Set(effectiveSelected), [effectiveSelected]);

  const groupedItems = useMemo(() => {
    const groups = [];
    const indexByGroup = new Map();

    relevantItems.forEach((item) => {
      const groupName = item.group || 'General';
      if (!indexByGroup.has(groupName)) {
        indexByGroup.set(groupName, groups.length);
        groups.push({ name: groupName, items: [] });
      }
      groups[indexByGroup.get(groupName)].items.push(item);
    });

    return groups;
  }, [relevantItems]);

  const handleToggleKey = (permKey) => {
    if (disabled || !grantableSet.has(permKey)) return;
    const next = new Set(effectiveSelected);
    if (next.has(permKey)) {
      next.delete(permKey);
    } else {
      next.add(permKey);
    }
    onChange?.(Array.from(next));
  };

  const handleToggleGroup = (groupItems) => {
    if (disabled) return;
    const allowedInGroup = groupItems.filter((item) => grantableSet.has(item.key)).map((i) => i.key);
    if (allowedInGroup.length === 0) return;

    const allChecked = allowedInGroup.every((k) => selectedSet.has(k));
    const next = new Set(effectiveSelected);
    if (allChecked) {
      allowedInGroup.forEach((k) => next.delete(k));
    } else {
      allowedInGroup.forEach((k) => next.add(k));
    }
    onChange?.(Array.from(next));
  };

  const handleSelectAllAllowed = () => {
    if (disabled) return;
    const allowed = relevantItems.filter((i) => grantableSet.has(i.key)).map((i) => i.key);
    onChange?.(allowed);
  };

  const handleClearOptional = () => {
    if (disabled) return;
    const minimal = relevantItems
      .filter((i) => i.key === 'dashboard.view' || i.key === 'notifications.view')
      .filter((i) => grantableSet.has(i.key))
      .map((i) => i.key);
    onChange?.(minimal);
  };

  const handleRestoreDefaults = () => {
    if (disabled) return;
    const allowedDefaults = isActorOwner
      ? [...roleDefaultKeys]
      : roleDefaultKeys.filter((k) => grantableSet.has(k));
    onChange?.(allowedDefaults, { resetToDefault: true });
  };

  if (normalizedRole === 'owner') {
    return (
      <div className="perm-selector-shell perm-owner-banner">
        <div className="perm-owner-badge">FULL OWNER AUTHORITY</div>
        <div style={{ fontSize: 12.5, lineHeight: 1.5 }}>
          Gym Owners automatically retain unrestricted access across all modules, financial approvals, staff permission governance, and security audit trails.
        </div>
      </div>
    );
  }

  if (normalizedRole === 'member' || relevantItems.length === 0) {
    return (
      <div className="perm-selector-shell perm-empty-note">
        Members automatically receive self-service portal permissions (their own membership card, class bookings, workout logs, and payment history).
      </div>
    );
  }

  const enabledCount = relevantItems.filter((i) => selectedSet.has(i.key)).length;
  const roleLabel = normalizedRole.charAt(0).toUpperCase() + normalizedRole.slice(1);

  return (
    <div className={`perm-selector-shell ${compact ? 'is-compact' : ''}`}>
      <div className="perm-selector-topbar">
        <div className="perm-topbar-meta">
          <span className="perm-count-pill">
            {enabledCount} / {relevantItems.length} Enabled
          </span>
          <span className="perm-role-hint">
            Configuring access for <strong>{roleLabel}</strong>
          </span>
        </div>

        <div className="perm-preset-actions">
          <button
            type="button"
            className="perm-preset-btn"
            onClick={handleRestoreDefaults}
            disabled={disabled}
            title={`Reset to standard ${roleLabel} permissions`}
          >
            Role Defaults
          </button>
          <button
            type="button"
            className="perm-preset-btn"
            onClick={handleSelectAllAllowed}
            disabled={disabled}
          >
            Allow All
          </button>
          <button
            type="button"
            className="perm-preset-btn"
            onClick={handleClearOptional}
            disabled={disabled}
          >
            Minimal
          </button>
        </div>
      </div>

      <div className={`perm-groups-grid ${compact ? 'cols-2' : 'cols-2'}`}>
        {groupedItems.map((group) => {
          const allowedGroupKeys = group.items.filter((i) => grantableSet.has(i.key)).map((i) => i.key);
          const allGroupOn =
            allowedGroupKeys.length > 0 && allowedGroupKeys.every((k) => selectedSet.has(k));

          return (
            <div key={group.name} className="perm-group-card">
              <div className="perm-group-head">
                <span className="perm-group-title">{group.name}</span>
                {allowedGroupKeys.length > 0 && (
                  <button
                    type="button"
                    className="perm-group-toggle"
                    onClick={() => handleToggleGroup(group.items)}
                    disabled={disabled}
                  >
                    {allGroupOn ? 'Uncheck all' : 'Check all'}
                  </button>
                )}
              </div>

              <div className="perm-items-list">
                {group.items.map((item) => {
                  const checked = selectedSet.has(item.key);
                  const canGrant = grantableSet.has(item.key);
                  const isLocked = disabled || !canGrant;
                  const isApprovalBypass = item.key === 'expenses.approve';

                  return (
                    <label
                      key={item.key}
                      className={`perm-item-row ${checked ? 'is-checked' : ''} ${isLocked ? 'is-locked' : ''}`}
                      title={!canGrant ? 'Locked: only the Gym Owner or a staff member holding this permission can grant it.' : item.description}
                    >
                      <input
                        type="checkbox"
                        className="perm-checkbox"
                        checked={checked}
                        disabled={isLocked}
                        onChange={() => handleToggleKey(item.key)}
                      />
                      <div className="perm-item-content">
                        <div className="perm-item-label-line">
                          <span className="perm-item-label">{item.label}</span>
                          {item.sensitive && (
                            <span className={`perm-tag ${isApprovalBypass ? 'tag-amber' : 'tag-warn'}`}>
                              {isApprovalBypass ? 'Owner Bypass' : 'Sensitive'}
                            </span>
                          )}
                          {!canGrant && <span className="perm-tag tag-locked">Owner Only</span>}
                        </div>
                        {!compact && <div className="perm-item-desc">{item.description}</div>}
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
