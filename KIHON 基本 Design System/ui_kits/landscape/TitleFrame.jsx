const {Stage,Text,Surface,Rule}=window.KIHONDesignSystem_bc9292;
const {In}=window.KitShared;
function TitleFrame({theme}){
  return (
    <Stage format="landscape" theme={theme}>
      <div style={{flex:1,display:'flex',alignItems:'center',gap:'calc(56px * var(--u))'}}>
        <div style={{flex:1,display:'flex',flexDirection:'column',gap:'calc(42px * var(--u))'}}>
          <In f={4}><Text role="display">给这八个字<br/>两秒钟</Text></In>
          <In f={12}><Text role="subtitle" color="muted">每个汉字留 7.5 帧，最少停留 26 帧。</Text></In>
        </div>
        <In f={16} role="panel" style={{flex:'0 0 calc(450px * var(--u))'}}>
          <Surface level="plate" style={{display:'flex',flexDirection:'column',gap:'calc(16px * var(--u))'}}>
            <span className="k-label">阅读时间</span>
            <In f={20} role="rule"><Rule/></In>
            {[['字数','8'],['帧率','30 fps'],['停留','60 f'],['时长','2.0 s']].map(([k,v])=>(
              <div key={k} style={{display:'flex',alignItems:'baseline',gap:'calc(14px * var(--u))'}}>
                <span className="k-data-label" style={{flex:1}}>{k}</span>
                <span className="k-data-tick" style={{color:'var(--ink)',fontWeight:700}}>{v}</span>
              </div>
            ))}
          </Surface>
        </In>
      </div>
    </Stage>
  );
}
window.TitleFrame=TitleFrame;