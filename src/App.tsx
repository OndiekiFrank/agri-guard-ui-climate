// Canvas-ready AgriGuard AI App – Fully Optimized with County, Advice, Weather, Climate, Natural Calamities, and Image/Video Preview
import React, { useEffect, useState } from 'react';
import { Leaf, UploadCloud, BarChart3, Share2, Download, Loader2 } from 'lucide-react';

export default function AgriguardPreview() {
  type LeafResult = { diagnosis: string; recommendation: string; confidence: number; date: string };
  type SoilResult = { carbonLevel: string; creditsUSD: number; confidence: number; date: string };

  const LOCAL_KEY = 'agri_guard_demo_v5';
  const counties = ['Nairobi', 'Kiambu', 'Kakamega', 'Makueni', 'Uasin Gishu'];

  const [county, setCounty] = useState('Nairobi');
  const [leafFile, setLeafFile] = useState<File | null>(null);
  const [soilFile, setSoilFile] = useState<File | null>(null);
  const [leafResult, setLeafResult] = useState<LeafResult | null>(null);
  const [soilResult, setSoilResult] = useState<SoilResult | null>(null);
  const [loadingLeaf, setLoadingLeaf] = useState(false);
  const [loadingSoil, setLoadingSoil] = useState(false);
  const [healthHistory, setHealthHistory] = useState<number[]>([]);
  const [carbonHistory, setCarbonHistory] = useState<number[]>([]);

  useEffect(() => {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        setLeafResult(parsed.leafResult || null);
        setSoilResult(parsed.soilResult || null);
        setHealthHistory(parsed.healthHistory || []);
        setCarbonHistory(parsed.carbonHistory || []);
        setCounty(parsed.county || 'Nairobi');
      } catch {} 
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(LOCAL_KEY, JSON.stringify({ county, leafResult, soilResult, healthHistory, carbonHistory }));
  }, [county, leafResult, soilResult, healthHistory, carbonHistory]);

  const nowISO = () => new Date().toISOString();
  const pushHistory = (arr:number[], val:number, maxLen=12) => { const copy=[...arr, Math.round(val)]; if(copy.length>maxLen) copy.shift(); return copy; };

  const handleLeafUpload = (file?: File) => {
    if(!file) return;
    setLeafFile(file);
    setLoadingLeaf(true);
    setTimeout(()=>{
      const seed=(file.size%100)+20;
      const confidence=Math.min(98, Math.max(60, Math.round(seed)));
      const diag=confidence>80?'Nitrogen deficiency':'Early-stage leaf chlorosis';
      const rec=confidence>80?'Apply 5 kg Urea/acre; monitor water and follow up in 10–14 days.':'Top-dress with compost tea; retest in 2 weeks.';
      setLeafResult({diagnosis:diag, recommendation:rec, confidence, date:nowISO()});
      setHealthHistory(h=>pushHistory(h,100-confidence));
      setLoadingLeaf(false);
    },1400);
  };

  const handleSoilUpload = (file?: File) => {
    if(!file) return;
    setSoilFile(file);
    setLoadingSoil(true);
    setTimeout(()=>{
      const seed=(file.size%100)+30;
      const confidence=Math.min(99, Math.max(65, Math.round(seed)));
      const levels=['Low','Medium','High'];
      const level=levels[Math.floor((confidence-65)/12)]||'Medium';
      const creditsUSD=Math.round((confidence/100)*40*100)/100;
      setSoilResult({carbonLevel:level, creditsUSD, confidence, date:nowISO()});
      setCarbonHistory(c=>pushHistory(c,creditsUSD));
      setLoadingSoil(false);
    },1500);
  };

  const getAdvice = () => {
    const adviceMap: Record<string,string>= {
      'Nairobi':'Ensure irrigation and pest control are optimized.',
      'Kiambu':'Soil testing recommended before fertilization.',
      'Kakamega':'High rainfall – monitor for fungal infections.',
      'Makueni':'Drought-resistant crops suggested.',
      'Uasin Gishu':'Ideal for maize and wheat – rotate crops regularly.'
    };
    return adviceMap[county]||'';
  };

  const getClimateInfo = () => {
    const climateMap: Record<string,string>= {
      'Nairobi':'Current Weather: 22°C, sunny. No alerts.',
      'Kiambu':'Current Weather: 20°C, light showers. Flood risk low.',
      'Kakamega':'Current Weather: 23°C, cloudy. Possible thunderstorms.',
      'Makueni':'Current Weather: 28°C, dry. Drought advisory in effect.',
      'Uasin Gishu':'Current Weather: 18°C, cool. No alerts.'
    };
    return climateMap[county]||'Weather data unavailable.';
  };

  const handleDownloadReport = () => { const printable=document.getElementById('agriguard-report'); if(!printable) return window.print(); const w=window.open('','_blank'); if(!w) return; w.document.write(`<html><head><title>AgriGuard AI - Report</title></head><body>${printable.innerHTML}</body></html>`); w.document.close(); w.focus(); w.print(); };

  const handleShareWhatsApp = () => {
    const lines: string=[`AgriGuard AI — Quick farm report (${county})`];
    if(leafResult) lines.push(`Leaf: ${leafResult.diagnosis} (${leafResult.confidence}%). ${leafResult.recommendation}`);
    if(soilResult) lines.push(`Soil: ${soilResult.carbonLevel} carbon — $${soilResult.creditsUSD} (${soilResult.confidence}%)`);
    lines.push(`Climate Info: ${getClimateInfo()}`);
    if(!leafResult && !soilResult) lines.push('No analyses yet — upload samples.');
    window.open(`https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`,'_blank');
  };

  const renderPreview = (file: File | null) => {
    if(!file) return null;
    const url = URL.createObjectURL(file);
    if(file.type.startsWith('video/')) return <video src={url} controls style={{width:'100%', borderRadius:'12px'}} />;
    return <img src={url} alt='preview' style={{width:'100%', borderRadius:'12px'}} />;
  };

  return (
    <div style={{width:'375px', height:'800px', margin:'0 auto', border:'1px solid #ccc', borderRadius:'12px', overflowY:'auto', boxShadow:'0 4px 12px rgba(0,0,0,0.1)', padding:'8px', background:'linear-gradient(to bottom right, #d1fae5, #bae6fd)'}}>
      <div style={{maxWidth:'360px', margin:'0 auto'}}>
        <h1 style={{textAlign:'center', color:'#047857', fontWeight:700, fontSize:'1.5rem', marginBottom:'0.5rem'}}>AgriGuard AI 🌱</h1>

        <div style={{marginBottom:'8px', padding:'4px', background:'#fff', borderRadius:'12px', boxShadow:'0 1px 4px rgba(0,0,0,0.1)'}}>
          <label style={{fontWeight:600}}>Select County:</label>
          <select value={county} onChange={e=>setCounty(e.target.value)} style={{width:'100%', padding:'4px', borderRadius:'8px', marginTop:'4px'}}>
            {counties.map(c=><option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div style={{background:'#fff', padding:'8px', borderRadius:'12px', marginBottom:'8px', boxShadow:'0 1px 4px rgba(0,0,0,0.1)'}}>
          <div style={{display:'flex', alignItems:'center', gap:'4px', marginBottom:'4px'}}><Leaf size={16} color='#059669' /> Scan Leaf</div>
          <label style={{display:'inline-flex', alignItems:'center', gap:'4px', cursor:'pointer', background:'#059669', color:'#fff', padding:'4px 8px', borderRadius:'8px'}}>
            <UploadCloud size={12} /> Upload
            <input type='file' style={{display:'none'}} accept='image/*,video/*' onChange={e=>e.target.files&&handleLeafUpload(e.target.files[0])} />
          </label>
          {renderPreview(leafFile)}
          {loadingLeaf ? <div style={{color:'#059669', display:'flex', alignItems:'center', gap:'4px'}}><Loader2 className='animate-spin' size={12} />Analyzing…</div> : leafResult && <div>{leafResult.diagnosis} ({leafResult.confidence}%)</div>}
        </div>

        <div style={{background:'#fff', padding:'8px', borderRadius:'12px', marginBottom:'8px', boxShadow:'0 1px 4px rgba(0,0,0,0.1)'}}>
          <div style={{display:'flex', alignItems:'center', gap:'4px', marginBottom:'4px'}}><BarChart3 size={16} color='#059669' /> Soil Carbon</div>
          <label style={{display:'inline-flex', alignItems:'center', gap:'4px', cursor:'pointer', background:'#059669', color:'#fff', padding:'4px 8px', borderRadius:'8px'}}>
            <UploadCloud size={12} /> Upload
            <input type='file' style={{display:'none'}} accept='image/*,video/*' onChange={e=>e.target.files&&handleSoilUpload(e.target.files[0])} />
          </label>
          {renderPreview(soilFile)}
          {loadingSoil ? <div style={{color:'#059669', display:'flex', alignItems:'center', gap:'4px'}}><Loader2 className='animate-spin' size={12} />Estimating…</div> : soilResult && <div>{soilResult.carbonLevel} — ${soilResult.creditsUSD} ({soilResult.confidence}%)</div>}
        </div>

        {county && <div style={{background:'#fff', padding:'8px', borderRadius:'12px', marginBottom:'8px', boxShadow:'0 1px 4px rgba(0,0,0,0.1)', fontSize:'0.85rem'}}>
          <strong>Advice for {county}:</strong> {getAdvice()}
        </div>}

        {county && <div style={{background:'#fff', padding:'8px', borderRadius:'12px', marginBottom:'8px', boxShadow:'0 1px 4px rgba(0,0,0,0.1)', fontSize:'0.85rem'}}>
          <strong>Climate & Weather Info:</strong> {getClimateInfo()}
        </div>}

        <div style={{display:'flex', gap:'4px'}}>
          <button onClick={handleDownloadReport} style={{flex:1, background:'#059669', color:'#fff', padding:'4px', borderRadius:'8px', display:'flex', justifyContent:'center', gap:'4px', alignItems:'center'}}><Download size={12} /> Download</button>
          <button onClick={handleShareWhatsApp} style={{flex:1, background:'#facc15', color:'#065f46', padding:'4px', borderRadius:'8px', display:'flex', justifyContent:'center', gap:'4px', alignItems:'center'}}><Share2 size={12} /> Share</button>
        </div>
      </div>
    </div>
  );
}
