// FileGrid.jsx — grid of thumbnail Windows, filterable + selectable.
const ArchiveFileGrid = ({ activeCat, selectedId, onSelect }) => {
  const { Tag, GrainOverlay } = window.CoreDesignSystem_61d596;
  const items = window.archiveCatalog.filter(i => activeCat === 'all' || i.tag === activeCat);
  return (
    <div
      style={{
        display:'grid',
        gridTemplateColumns:'repeat(auto-fill, minmax(min(138px, 100%), 1fr))',
        gap: 12,
      }}
    >
      {items.map(item => {
        const isSel = item.id === selectedId;
        return (
          <button
            key={item.id}
            aria-pressed={isSel}
            onClick={() => onSelect(item.id)}
            style={{
              padding: 4, cursor:'pointer', display:'block', textAlign:'left',
              background:isSel ? 'var(--paper-stained)' : 'var(--paper)',
              border:'1px solid var(--line)',
              boxShadow: isSel
                ? 'var(--bevel-in), var(--glow-peach)'
                : 'var(--bevel-out)',
              fontFamily:'inherit',
              color:'var(--ink)',
            }}
          >
            <div style={{
                position:'relative', width:'100%', aspectRatio:'5/4', overflow:'hidden',
                background:'var(--tile-300)',
              }}>
              <img
                src={window.previewUrlFor(item)}
                alt=""
                style={{ width:'100%', height:'100%', objectFit:'cover',
                         filter:'var(--filter-overexposed)' }}
              />
              <GrainOverlay opacity={0.12} />
            </div>
            <div style={{ padding:'6px 4px 3px', display:'flex', flexDirection:'column', gap:5 }}>
              <div style={{ fontFamily:'var(--font-pixel-mono)', fontSize:15, alignSelf:'flex-start', padding:'1px 3px', color:isSel ? 'var(--paper)' : 'var(--ink)', background:isSel ? 'var(--ink)' : 'transparent' }}>
                {item.title}.jpg
              </div>
              <div>
                <Tag variant={item.tone}>{item.tag}</Tag>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
window.ArchiveFileGrid = ArchiveFileGrid;
