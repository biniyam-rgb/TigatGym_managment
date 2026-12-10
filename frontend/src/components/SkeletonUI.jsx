export function SkeletonBox({ width = '100%', height = 14, radius = 6, style = {} }) {
  return (
    <div
      className="skeleton-pulse"
      aria-hidden="true"
      style={{
        width,
        height,
        borderRadius: radius,
        ...style,
      }}
    />
  );
}

export function TableSkeletonRows({ rows = 6, columns = 5 }) {
  const widths = ['68%', '54%', '76%', '48%', '60%', '42%', '58%', '44%'];
  return Array.from({ length: rows }).map((_, rowIdx) => (
    <tr key={`sk_row_${rowIdx}`} aria-hidden="true">
      {Array.from({ length: columns }).map((__, colIdx) => (
        <td key={`sk_cell_${rowIdx}_${colIdx}`} style={{ padding: '14px 12px' }}>
          {colIdx === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <SkeletonBox width={30} height={30} radius={8} style={{ flexShrink: 0 }} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 5 }}>
                <SkeletonBox width={widths[(rowIdx + colIdx) % widths.length]} height={13} radius={4} />
                <SkeletonBox width="45%" height={10} radius={4} />
              </div>
            </div>
          ) : (
            <SkeletonBox
              width={colIdx === columns - 1 ? 82 : widths[(rowIdx + colIdx) % widths.length]}
              height={colIdx === columns - 1 ? 26 : 14}
              radius={colIdx === columns - 1 ? 8 : 5}
              style={colIdx === columns - 1 ? { marginLeft: 'auto' } : undefined}
            />
          )}
        </td>
      ))}
    </tr>
  ));
}

export function TablePanelSkeleton({ rows = 6, columns = 5, compact = false }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading table data"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: compact ? 8 : 10,
        padding: compact ? '14px' : '18px 20px',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          gap: 14,
          paddingBottom: 10,
          borderBottom: '1px solid rgba(148, 163, 184, 0.16)',
        }}
      >
        {Array.from({ length: columns }).map((_, idx) => (
          <SkeletonBox key={`sk_th_${idx}`} width={idx === 0 ? '60%' : '50%'} height={11} radius={4} />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div
          key={`sk_pr_${rIdx}`}
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            gap: 14,
            alignItems: 'center',
            padding: compact ? '8px 0' : '11px 0',
            borderBottom: rIdx < rows - 1 ? '1px solid rgba(148, 163, 184, 0.1)' : 'none',
          }}
        >
          {Array.from({ length: columns }).map((__, cIdx) => (
            <SkeletonBox
              key={`sk_pc_${rIdx}_${cIdx}`}
              width={cIdx === 0 ? '82%' : cIdx === columns - 1 ? '62%' : '72%'}
              height={cIdx === columns - 1 ? 24 : 14}
              radius={cIdx === columns - 1 ? 8 : 5}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function CardGridSkeleton({ count = 6, columnsMin = 290, heroHeight = 128 }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading cards"
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(auto-fill, minmax(${columnsMin}px, 1fr))`,
        gap: 16,
      }}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={`sk_card_${idx}`}
          style={{
            borderRadius: 14,
            border: '1px solid rgba(148, 163, 184, 0.18)',
            background: 'rgba(148, 163, 184, 0.04)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {heroHeight > 0 && <SkeletonBox width="100%" height={heroHeight} radius={0} />}
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <SkeletonBox width="58%" height={18} radius={5} />
              <SkeletonBox width={64} height={20} radius={999} />
            </div>
            <SkeletonBox width="88%" height={12} radius={4} />
            <SkeletonBox width="70%" height={12} radius={4} />
            <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
              <SkeletonBox width="100%" height={34} radius={8} />
              <SkeletonBox width="38%" height={34} radius={8} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ListStreamSkeleton({ count = 5, hasAvatar = true }) {
  return (
    <div aria-busy="true" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '8px 0' }}>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={`sk_list_${idx}`}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 14px',
            borderRadius: 12,
            border: '1px solid rgba(148, 163, 184, 0.16)',
            background: 'rgba(148, 163, 184, 0.04)',
          }}
        >
          {hasAvatar && <SkeletonBox width={36} height={36} radius={10} style={{ flexShrink: 0 }} />}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
              <SkeletonBox width="42%" height={14} radius={4} />
              <SkeletonBox width={72} height={14} radius={999} />
            </div>
            <SkeletonBox width="78%" height={12} radius={4} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton({ columns = 8, height = 200 }) {
  const barPairs = [
    [48, 32],
    [66, 44],
    [54, 62],
    [82, 48],
    [70, 56],
    [88, 60],
    [62, 74],
    [78, 50],
  ];

  return (
    <div aria-busy="true" aria-label="Loading chart data" style={{ padding: '12px 4px 4px' }}>
      <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
        <SkeletonBox width={118} height={26} radius={999} />
        <SkeletonBox width={118} height={26} radius={999} />
        <SkeletonBox width={104} height={26} radius={999} />
      </div>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', height }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', paddingBottom: 24 }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <SkeletonBox key={`sk_y_${i}`} width={32} height={10} radius={4} />
          ))}
        </div>
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: 12, alignItems: 'flex-end', height: '100%' }}>
          {Array.from({ length: columns }).map((_, idx) => {
            const [revPct, expPct] = barPairs[idx % barPairs.length];
            return (
              <div key={`sk_col_${idx}`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, height: '100%', justifyContent: 'flex-end' }}>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 5, width: '100%', justifyContent: 'center', flex: 1 }}>
                  <SkeletonBox width={14} height={`${revPct}%`} radius={6} />
                  <SkeletonBox width={14} height={`${expPct}%`} radius={6} />
                </div>
                <SkeletonBox width={28} height={10} radius={4} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
