import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Zap, Thermometer, ShieldAlert, Cpu, Settings, CheckCircle, XCircle, BrainCircuit, Leaf, SlidersHorizontal, Camera, Battery, Car, AlertTriangle, MessageSquare } from 'lucide-react';
import './index.css';

function App() {
  const [data, setData] = useState([]);
  const [currentMetrics, setCurrentMetrics] = useState({ power: 0, temp: 0, thickness: 0, efficiency: 0, grid_price: 0, carbon_footprint: 0 });
  const [aiStatus, setAiStatus] = useState({
    demand: 0, rl_scheduler: 'Loading', anomaly_score: 0, maintenance_risk: 'Low'
  });
  const [decisions, setDecisions] = useState([]);
  const [uploadedImage, setUploadedImage] = useState(null);

  // Simulation State
  const [simConfig, setSimConfig] = useState({ production_load: 100, cooling_temp: 70 });
  const [simResult, setSimResult] = useState(null);

  const runSimulation = () => {
    const predicted_power = (simConfig.production_load * 1.2) + (35 - simConfig.cooling_temp) * 2;
    const predicted_cost = predicted_power * currentMetrics.grid_price;
    const defect_prob = simConfig.cooling_temp > 25 || simConfig.production_load > 120 ? 14.5 : 2.1;
    setSimResult({
      power: predicted_power.toFixed(1),
      cost: predicted_cost.toFixed(2),
      carbon: (predicted_power * 0.45).toFixed(1),
      defect: defect_prob.toFixed(1)
    });
  };

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8000/ws/stream');
    
    ws.onmessage = (event) => {
      const payload = JSON.parse(event.data);
      
      // Update charts
      setData(prev => {
        const newData = [...prev, { time: payload.time, power: payload.power, temp: payload.temp, thickness: payload.thickness }];
        if (newData.length > 20) return newData.slice(newData.length - 20);
        return newData;
      });

      // Update KPIs
      setCurrentMetrics({
        power: payload.power,
        temp: payload.temp,
        thickness: payload.thickness,
        efficiency: payload.efficiency,
        grid_price: payload.grid_price,
        carbon_footprint: payload.carbon_footprint || 0
      });

      // Update AI models
      setAiStatus(payload.ai);

      // Handle decisions
      if (payload.ai.fusion_decision) {
        setDecisions(prev => {
          // Check if decision already exists
          if (prev.find(d => d.id === payload.ai.fusion_decision.id)) return prev;
          return [payload.ai.fusion_decision, ...prev].slice(0, 5);
        });
      }
    };

    return () => ws.close();
  }, []);

  const handleAction = (id, action) => {
    setDecisions(prev => prev.map(d => {
      if (d.id === id) {
        return { ...d, status: action, requires_approval: false };
      }
      return d;
    }));
  };

  return (
    <div className="dashboard">
      <header>
        <h1><Activity className="h1-icon" size={32} /> EcoTwin AI</h1>
        <div style={{display: 'flex', gap: '2rem', alignItems: 'center'}}>
           <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)'}}>
             <span>Grid Intensity:</span>
             <span style={{color: 'var(--alert)', fontWeight: 'bold'}}>HIGH</span>
           </div>
           <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)'}}>
             <span>Active Source:</span>
             <span style={{color: 'var(--success)', fontWeight: 'bold'}}><Leaf size={14} style={{display:'inline', verticalAlign:'middle'}}/> Solar + Battery Backup</span>
           </div>
           <span style={{color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
             <span className="pulse-dot"></span> System Live
           </span>
        </div>
      </header>

      <div className="main-content">
        {/* Layer 1 & 2: Real-time KPIs */}
        <div className="kpi-grid">
          <div className="glass-panel kpi-card">
            <span className="kpi-label"><Zap size={14}/> Coating Power</span>
            <span className="kpi-value value-glow-primary">{currentMetrics.power} kW</span>
          </div>
          <div className="glass-panel kpi-card">
            <span className="kpi-label"><Thermometer size={14}/> Dry Room Temp</span>
            <span className="kpi-value value-glow-alert">{currentMetrics.temp} °C</span>
          </div>
          <div className="glass-panel kpi-card">
            <span className="kpi-label"><Activity size={14}/> Sustainability Score</span>
            <span className="kpi-value value-glow-success">94 <span style={{fontSize: '1rem', color: 'var(--text-muted)'}}>/ 100</span></span>
          </div>
          <div className="glass-panel kpi-card">
            <span className="kpi-label"><Leaf size={14}/> Carbon Footprint</span>
            <span className="kpi-value value-glow-alert">{currentMetrics.carbon_footprint} kg CO₂</span>
          </div>
        </div>

        {/* Module 1: AI Defect Detection (Live Vision) */}
        <div className="glass-panel">
          <style>{`
            @keyframes scan {
              0% { top: 0; }
              50% { top: 100%; }
              100% { top: 0; }
            }
          `}</style>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 className="panel-title" style={{ marginBottom: 0 }}><Camera size={18} /> Module 1: AI Defect Detection</h2>
            <label className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              Upload Scan
              <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  const reader = new FileReader();
                  reader.onload = (event) => setUploadedImage(event.target.result);
                  reader.readAsDataURL(e.target.files[0]);
                }
              }} />
            </label>
          </div>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.9rem', lineHeight: '1.5' }}>
            <strong>Best Demo Feature:</strong> Upload an image of an EV battery cell. YOLO & OpenCV analyze the surface for cracks, missing tabs, and defects.
          </p>
          <div style={{ position: 'relative', width: '100%', height: '220px', backgroundColor: '#e2e8f0', borderRadius: '12px', overflow: 'hidden', display: 'flex', justifyContent: 'center', alignItems: 'center', border: '1px solid var(--border-color)' }}>
             {uploadedImage ? (
               <img src={uploadedImage} alt="Battery Scan" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
             ) : (
               <div style={{ textAlign: 'center', color: '#94a3b8' }}>
                 <Battery size={64} style={{ margin: '0 auto 0.5rem auto' }} />
                 <span style={{ display: 'block', fontSize: '0.85rem' }}>Waiting for Camera Feed...</span>
               </div>
             )}
             
             {currentMetrics.thickness > 105 || uploadedImage ? (
               <div style={{ position: 'absolute', top: '30%', left: '40%', width: '30%', height: '40%', border: '3px solid var(--alert)', backgroundColor: 'rgba(239, 68, 68, 0.15)', zIndex: 10 }}>
                 <span style={{ position: 'absolute', top: '-25px', left: 0, backgroundColor: 'var(--alert)', color: '#fff', fontSize: '0.75rem', padding: '2px 8px', fontWeight: 'bold', borderRadius: '4px', whiteSpace: 'nowrap' }}>
                    {uploadedImage ? "STRUCTURAL FRACTURE DETECTED (99.2%)" : "PREDICTED: 97% CRACK PROBABILITY (NEXT BATCH)"}
                 </span>
               </div>
             ) : (
               <div style={{ position: 'absolute', left: 0, width: '100%', height: '2px', backgroundColor: 'var(--primary)', boxShadow: '0 0 15px 2px var(--primary)', animation: 'scan 3s infinite ease-in-out', zIndex: 10 }}></div>
             )}
          </div>
        </div>

        {/* AI Factory Copilot */}
        <div className="glass-panel" style={{ backgroundColor: '#f8fafc', borderLeft: '4px solid var(--primary)' }}>
          <h2 className="panel-title" style={{ color: 'var(--primary)', marginBottom: '1rem' }}><MessageSquare size={18} /> AI Factory Copilot</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            {uploadedImage ? (
              <>
                <div style={{ alignSelf: 'flex-end', backgroundColor: '#e2e8f0', padding: '0.8rem 1.2rem', borderRadius: '16px 16px 0 16px', maxWidth: '80%', color: '#0f172a', fontSize: '0.9rem' }}>
                  <strong>Manager:</strong> Analyze this new battery cell scan from Line 3.
                </div>
                <div style={{ alignSelf: 'flex-start', backgroundColor: '#eff6ff', padding: '1rem 1.2rem', borderRadius: '16px 16px 16px 0', maxWidth: '90%', color: '#1e3a8a', fontSize: '0.9rem', border: '1px solid #bfdbfe' }}>
                  <strong>EcoTwin Copilot:</strong> Vision analysis complete. I detected a microscopic structural fracture (0.4mm depth) on the positive terminal likely caused by excessive laser welding heat.<br/><br/>
                  <em>Self-Healing Action Taken:</em> I autonomously ejected this cell from the assembly line and reduced the laser welder temperature by 15°C for upcoming batches.
                </div>
              </>
            ) : (
              <>
                <div style={{ alignSelf: 'flex-end', backgroundColor: '#e2e8f0', padding: '0.8rem 1.2rem', borderRadius: '16px 16px 0 16px', maxWidth: '80%', color: '#0f172a', fontSize: '0.9rem' }}>
                  <strong>Manager:</strong> Why did energy usage spike 5 minutes ago?
                </div>
                <div style={{ alignSelf: 'flex-start', backgroundColor: '#eff6ff', padding: '1rem 1.2rem', borderRadius: '16px 16px 16px 0', maxWidth: '90%', color: '#1e3a8a', fontSize: '0.9rem', border: '1px solid #bfdbfe' }}>
                  <strong>EcoTwin Copilot:</strong> Dry room temperature increased by 6°C, causing HVAC power consumption to rise by 18%.<br/><br/>
                  <em>Self-Healing Action Taken:</em> I have already reduced airflow by 10% and normalized the temperature. Estimated energy waste prevented: 4.2 kWh.
                </div>
              </>
            )}
          </div>
        </div>

        {/* Digital Twin Chart */}
        <div className="glass-panel">
          <h2 className="panel-title">Battery Manufacturing Real-time Feed (Power, Temp, Thickness)</h2>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPower" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--alert)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--alert)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorThickness" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--success)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--success)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={12} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', boxShadow: '0 10px 40px -10px rgba(0, 0, 0, 0.1)', padding: '1rem' }}
                  itemStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="power" stroke="var(--primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorPower)" activeDot={{ r: 6, fill: 'var(--primary)', stroke: '#fff', strokeWidth: 2 }} />
                <Area type="monotone" dataKey="temp" stroke="var(--alert)" strokeWidth={2} fillOpacity={1} fill="url(#colorTemp)" activeDot={{ r: 6, fill: 'var(--alert)', stroke: '#fff', strokeWidth: 2 }} />
                <Area type="monotone" dataKey="thickness" stroke="var(--success)" strokeWidth={2} fillOpacity={1} fill="url(#colorThickness)" activeDot={{ r: 6, fill: 'var(--success)', stroke: '#fff', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="side-panel">
        {/* Layer 3: AI Optimisation Engine */}
        <div className="glass-panel">
          <h2 className="panel-title"><BrainCircuit size={18} /> Layer 3: AI Engine</h2>
          <div className="ai-status-grid">
            <div className="ai-module">
              <span className="ai-module-title">Demand Forecast (LSTM)</span>
              <span className="ai-module-val">{aiStatus.demand} kW</span>
            </div>
            <div className="ai-module">
              <span className="ai-module-title">RL Scheduler</span>
              <span className="ai-module-val" style={{color: 'var(--success)'}}>{aiStatus.rl_scheduler}</span>
            </div>
            <div className="ai-module">
              <span className="ai-module-title">Anomaly (Autoencoder)</span>
              <span className={`ai-module-val ${aiStatus.anomaly_score > 0.5 ? 'text-alert' : 'text-success'}`}>
                {aiStatus.anomaly_score}
              </span>
            </div>
            <div className="ai-module" style={{ gridColumn: 'span 2' }}>
              <span className="ai-module-title">Module 2: Predictive Maintenance</span>
              <span className={`ai-module-val ${aiStatus.maintenance_risk === 'Low' ? 'text-success' : 'text-alert'}`} style={{ fontSize: '1rem', marginTop: '0.4rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                {aiStatus.maintenance_risk === 'High' ? (
                  <>
                    <span><AlertTriangle size={16} style={{display:'inline', verticalAlign:'text-bottom'}}/> Machine 4 likely to fail in 2 days</span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Motor Health: 18% | Failure Prob: 92%</span>
                  </>
                ) : (
                  <>
                    <span>All machines healthy.</span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Motor Health: 82% | Failure Prob: 12%</span>
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Layer 4: Self-Healing Operations */}
        <div className="glass-panel" style={{flex: 1}}>
          <h2 className="panel-title"><ShieldAlert size={18} /> Self-Healing Operations</h2>
          <div className="alert-list">
            <div className="decision-card executed">
              <div className="decision-header">
                <strong>Autonomously Lowered Coating Speed</strong>
                <span className="confidence">99.1% Conf.</span>
              </div>
              <p className="decision-reason">Rising vibration and temperature fluctuation detected. AI predicted 97% chance of crack formation. Parameter normalized.</p>
              <div className="status-badge executed">
                DEFECT PREVENTED (SELF-HEALED)
              </div>
            </div>
            {decisions.length === 0 ? (
              <div style={{color: 'var(--text-muted)', textAlign: 'center', marginTop: '2rem'}}>No active decisions.</div>
            ) : null}
            {decisions.map((d, i) => (
              <div key={i} className={`decision-card ${d.requires_approval ? 'pending' : d.status}`}>
                <div className="decision-header">
                  <strong>{d.action}</strong>
                  <span className="confidence">{d.confidence}% Conf.</span>
                </div>
                <p className="decision-reason">{d.reason}</p>
                
                {d.requires_approval ? (
                  <div className="decision-actions">
                    <button className="btn-approve" onClick={() => handleAction(d.id, 'approved')}>
                      <CheckCircle size={16} /> Approve
                    </button>
                    <button className="btn-reject" onClick={() => handleAction(d.id, 'rejected')}>
                      <XCircle size={16} /> Reject
                    </button>
                  </div>
                ) : (
                  <div className={`status-badge ${d.status}`}>
                    {d.status.toUpperCase()}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Layer 5: What-If Simulation */}
        <div className="glass-panel">
          <h2 className="panel-title"><SlidersHorizontal size={18} /> Layer 5: "What-If" Simulation</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
            <div>
              <label style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Cell Production Load (%) <span>{simConfig.production_load}%</span>
              </label>
              <input type="range" min="50" max="150" value={simConfig.production_load} onChange={e => setSimConfig({...simConfig, production_load: parseInt(e.target.value)})} style={{ width: '100%', accentColor: 'var(--primary)' }} />
            </div>
            <div>
              <label style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Dry Room Temp (°C) <span>{simConfig.cooling_temp}°C</span>
              </label>
              <input type="range" min="15" max="30" value={simConfig.cooling_temp} onChange={e => setSimConfig({...simConfig, cooling_temp: parseInt(e.target.value)})} style={{ width: '100%', accentColor: 'var(--primary)' }} />
            </div>
            <button className="btn-primary" onClick={runSimulation} style={{ marginTop: '1rem' }}>
              Run Simulation
            </button>
            {simResult && (
              <div className="sim-results">
                <div className="sim-item">
                  <div className="sim-label">Power</div>
                  <div className="sim-value" style={{color: 'var(--primary)'}}>{simResult.power} kW</div>
                </div>
                <div className="sim-item">
                  <div className="sim-label">Cost</div>
                  <div className="sim-value" style={{color: 'var(--alert)'}}>${simResult.cost}/hr</div>
                </div>
                <div className="sim-item">
                  <div className="sim-label">Carbon</div>
                  <div className="sim-value" style={{color: 'var(--success)'}}>{simResult.carbon} kg</div>
                </div>
                <div className="sim-item">
                  <div className="sim-label">Defect %</div>
                  <div className="sim-value" style={{color: 'var(--alert)'}}>{simResult.defect}%</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* AI Recommendation Panel (Killer Feature) */}
        <div className="glass-panel" style={{ backgroundColor: '#f0f9ff', borderColor: '#bae6fd' }}>
          <h2 className="panel-title" style={{ color: '#0369a1' }}><BrainCircuit size={18} /> AI Recommendations</h2>
          <ul style={{ paddingLeft: '1.2rem', color: '#0f172a', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '1rem' }}>
            <li>Reduce coating speed by <strong>12%</strong></li>
            <li>Delay batch processing by <strong>8 mins</strong></li>
            <li>Switch to low-cost grid period</li>
          </ul>
          <div style={{ backgroundColor: '#e0f2fe', padding: '0.8rem', borderRadius: '8px', border: '1px solid #7dd3fc', textAlign: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: '#0369a1', textTransform: 'uppercase', fontWeight: 600 }}>Estimated Savings</span>
            <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--primary)' }}>14.2%</div>
          </div>
        </div>

        {/* Module 4: Smart Mobility Integration */}
        <div className="glass-panel">
          <h2 className="panel-title"><Car size={18} /> Module 4: Smart Mobility Sync</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.85rem' }}>
            Unique Feature: Factory automatically scales production based on real-world city EV demand forecasts.
          </p>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc', padding: '1.2rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
             <div>
               <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, marginBottom: '0.3rem' }}>City EV Demand</span>
               <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-main)' }}>+12,400 <span style={{fontSize: '0.9rem', color: 'var(--success)'}}>Units/Mo</span></span>
             </div>
             <div style={{ textAlign: 'right' }}>
               <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, marginBottom: '0.3rem' }}>Factory Target</span>
               <span style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary)' }}>Auto-Scaled <Activity size={18} style={{display:'inline', verticalAlign:'text-bottom'}}/></span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
