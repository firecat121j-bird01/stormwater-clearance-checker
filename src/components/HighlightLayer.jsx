// Screen-space highlights over the transformed plan. Retains the shared
// site's measured dimension lines, calibration markers and selection.
export function pointsOf(a) {
  if(a.points && a.points.length>=2)return a.points;
  if(a.rect){const{x,y,w,h}=a.rect;return [{x,y},{x:x+w,y},{x:x+w,y:y+h},{x,y:y+h}];}
  return [];
}
export default function HighlightLayer({annotations,displayWidth:w,displayHeight:h,draftPoints,cursor,selectedId,onSelect,riskById,pendingPoints,measures=[],pickPoints,interactive=true}) {
  if(!(w>0&&h>0))return null;
  const coords=pts=>pts.map(p=>`${p.x*w},${p.y*h}`).join(' ');
  const line=(a,b,cls)=><line className={cls} x1={a.x*w} y1={a.y*h} x2={b.x*w} y2={b.y*h}/>;
  const dot=(p,cls,key)=><circle key={key} className={cls} cx={p.x*w} cy={p.y*h} r="4"/>;
  const pending=pendingPoints?.length>=3;
  const active=pending?pendingPoints:draftPoints;
  return <svg className="highlight-layer highlight-layer--screen" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{inset:0,width:'100%',height:'100%',overflow:'hidden'}} aria-label="Plan highlights and measurements">
    {annotations.map((a,i)=>{
      const pts=pointsOf(a);if(pts.length<3)return null;
      const cx=pts.reduce((n,p)=>n+p.x,0)/pts.length*w,cy=pts.reduce((n,p)=>n+p.y,0)/pts.length*h;
      return <g key={a.id} className="hl-group" style={{pointerEvents:interactive?'auto':'none'}} onPointerDown={e=>{if(interactive)e.stopPropagation();}} onClick={e=>{if(interactive){e.stopPropagation();onSelect(a);}}}>
        <polygon className="hl-saved-halo" points={coords(pts)} style={{vectorEffect:'non-scaling-stroke'}}/>
        <polygon className={`hl-poly hl-poly--${riskById?.[a.id]??'none'} ${selectedId===a.id?'hl-poly--selected':''}`} points={coords(pts)}/>
        <g className="hl-tag" transform={`translate(${cx} ${cy})`}><circle className="hl-tag__bg" r="8"/><text className="hl-tag__num" textAnchor="middle" dominantBaseline="central">{i+1}</text></g>
      </g>;
    })}
    {active?.length>0&&<g className="hl-draft" pointerEvents="none">
      {active.length>=3&&<polygon className="hl-draft__fill" points={coords(active)}/>}
      {active.length>=2&&(pending?<><polygon className="hl-draft__halo" points={coords(active)}/><polygon className="hl-draft__line" points={coords(active)}/></>:<><polyline className="hl-draft__halo" points={coords(active)}/><polyline className="hl-draft__line" points={coords(active)}/>{active.length>=3&&line(active[active.length-1],active[0],'hl-draft__close')}</>)}
      {!pending&&cursor&&line(active[active.length-1],cursor,'hl-draft__rubber')}
      {active.map((p,i)=><g key={i} transform={`translate(${p.x*w} ${p.y*h})`}><circle className="hl-corner" r="6"/><text className="hl-corner__number" textAnchor="middle" dominantBaseline="central">{i+1}</text></g>)}
    </g>}
    {measures.map((m,i)=><g key={i} className={`hl-measure hl-measure--${m.status??'none'}`} pointerEvents="none">{line(m.a,m.b,'hl-measure__halo')}{line(m.a,m.b,'hl-measure__line')}{dot(m.a,'hl-measure__end','a')}{dot(m.b,'hl-measure__end','b')}</g>)}
    {pickPoints?.map((p,i)=>dot(p,'hl-measure__end hl-measure__end--pick',i))}
  </svg>;
}
