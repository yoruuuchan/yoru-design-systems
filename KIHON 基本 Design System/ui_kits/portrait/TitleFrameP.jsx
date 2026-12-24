const {Stage,Text}=window.KIHONDesignSystem_bc9292;
const {In}=window.KitShared;
function TitleFrameP({theme}){
  return (
    <Stage format="portrait" theme={theme}>
      <div style={{flex:1,display:'flex',flexDirection:'column',justifyContent:'center',gap:'calc(52px * var(--u))'}}>
        <In f={4}><Text role="display" style={{fontSize:'calc(var(--type-display-portrait) * 1.22 * var(--u))'}}>给这八个字<br/>两秒钟</Text></In>
        <In f={12}><Text role="subtitle" color="muted">每字留 7.5 帧。<br/>每秒 30 帧，八个字正好两秒。</Text></In>
      </div>
    </Stage>
  );
}
window.TitleFrameP=TitleFrameP;