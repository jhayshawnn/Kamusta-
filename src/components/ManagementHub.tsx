import React from 'react';
import { 
  Lock, AlertCircle, RefreshCw, Brain, ChevronRight, 
  Trash2, Edit2, Save, X, Plus, Shield, CheckCircle2, Sliders, Play
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar 
} from 'recharts';
import { AggregateStats, ManagementInsight } from '../types';

interface ManagementHubProps {
  isPinVerified: boolean;
  managementPin: string;
  setManagementPin: (pin: string) => void;
  pinError: string;
  verifyManagementAccess: (e: React.FormEvent) => void;
  stats: AggregateStats | null;
  overview: {
    avgStress: number;
    avgFatigue: number;
    avgSafety: number;
    avgMorale: number;
    participRate: number;
    riskLevel: string;
  };
  latestInsight: ManagementInsight | null;
  isAnalyzing: boolean;
  triggerGeminiAssessment: () => void;
  projects: any[];
  showProjectManager: boolean;
  setShowProjectManager: (show: boolean) => void;
  newProjectName: string;
  setNewProjectName: (name: string) => void;
  newProjectTotal: number | '';
  setNewProjectTotal: (total: number | '') => void;
  editingProjectId: string | null;
  setEditingProjectId: (id: string | null) => void;
  editingProjectTotal: number | '';
  setEditingProjectTotal: (total: number | '') => void;
  projectError: string;
  projectSuccessMsg: string;
  handleSaveProject: (e: React.FormEvent, existingProj?: any) => void;
  handleDeleteProject: (id: string) => void;
}

export default function ManagementHub({
  isPinVerified,
  managementPin,
  setManagementPin,
  pinError,
  verifyManagementAccess,
  stats,
  overview,
  latestInsight,
  isAnalyzing,
  triggerGeminiAssessment,
  projects,
  showProjectManager,
  setShowProjectManager,
  newProjectName,
  setNewProjectName,
  newProjectTotal,
  setNewProjectTotal,
  editingProjectId,
  setEditingProjectId,
  editingProjectTotal,
  setEditingProjectTotal,
  projectError,
  projectSuccessMsg,
  handleSaveProject,
  handleDeleteProject
}: ManagementHubProps) {

  if (!isPinVerified) {
    return (
      <div className="max-w-md mx-auto bg-brand-panel p-6 sm:p-8 rounded-sm border border-brand-faint space-y-6 text-center mt-8">
        <div className="w-12 h-12 bg-brand-accent/10 border border-brand-accent/20 rounded-full flex items-center justify-center text-brand-accent mx-auto">
          <Lock className="w-5 h-5" />
        </div>
        <div className="space-y-1.5">
          <h2 className="font-display text-lg uppercase tracking-wider text-brand-ink">Management Authentication</h2>
          <p className="text-xs text-brand-medium max-w-sm mx-auto leading-relaxed font-sans">
            Access code required to view aggregated, non-individuated shift logs and analytical trends.
          </p>
        </div>

        <form onSubmit={verifyManagementAccess} className="space-y-4">
          <div className="text-left space-y-1">
            <label className="text-[10px] font-mono font-bold text-brand-medium uppercase tracking-wider block">Access PIN</label>
            <input 
              type="password" 
              placeholder="ENTER CONFIDENTIAL CODE..."
              value={managementPin}
              onChange={(e) => setManagementPin(e.target.value)}
              className="w-full bg-brand-bg border border-brand-faint rounded-sm px-3 py-2.5 text-xs font-mono text-brand-ink focus:outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent"
            />
            <div className="text-[10px] text-brand-medium mt-1">
              💡 Supervisor Key: <strong className="text-brand-accent">admin</strong> or <strong className="text-brand-accent">1234</strong>
            </div>
          </div>

          {pinError && (
            <div className="bg-rose-950/40 border border-rose-800 text-rose-300 text-xs p-3 rounded-sm font-mono text-left">
              ❌ {pinError}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-brand-accent hover:bg-opacity-90 text-white font-display font-bold py-3 px-4 text-xs tracking-wider uppercase rounded-sm transition-all cursor-pointer"
          >
            Authorize Access
          </button>
        </form>
      </div>
    );
  }

  // Risk Badge logic
  const getRiskColor = (risk: string) => {
    if (risk === 'Critical' || risk === 'High') return 'text-rose-400 bg-rose-950/20 border-rose-900';
    if (risk === 'Elevated') return 'text-yellow-400 bg-yellow-950/20 border-yellow-900';
    return 'text-emerald-400 bg-emerald-950/20 border-emerald-900';
  };

  return (
    <div className="space-y-6">
      
      {/* 1. AGGREGATED METRICS SUMMARY CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        
        <div className="bg-brand-panel border border-brand-faint p-4 rounded-sm flex flex-col justify-between">
          <span className="font-mono text-[9px] uppercase tracking-wider text-brand-medium block">STRESS_LEVEL</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="font-display text-2xl font-extrabold text-brand-accent">{overview.avgStress.toFixed(1)}</span>
            <span className="font-mono text-[10px] text-brand-medium">/ 5.0</span>
          </div>
          <span className="font-mono text-[8px] text-brand-medium/60 mt-1 block">AGGREGATED MEAN</span>
        </div>

        <div className="bg-brand-panel border border-brand-faint p-4 rounded-sm flex flex-col justify-between">
          <span className="font-mono text-[9px] uppercase tracking-wider text-brand-medium block">PHYSICAL_FATIGUE</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="font-display text-2xl font-extrabold text-brand-ink">{overview.avgFatigue.toFixed(1)}</span>
            <span className="font-mono text-[10px] text-brand-medium">/ 5.0</span>
          </div>
          <span className="font-mono text-[8px] text-brand-medium/60 mt-1 block">POST-SHIFT MEAN</span>
        </div>

        <div className="bg-brand-panel border border-brand-faint p-4 rounded-sm flex flex-col justify-between">
          <span className="font-mono text-[9px] uppercase tracking-wider text-brand-medium block">SAFETY_FREEDOM</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="font-display text-2xl font-extrabold text-emerald-400">{overview.avgSafety.toFixed(1)}</span>
            <span className="font-mono text-[10px] text-brand-medium">/ 5.0</span>
          </div>
          <span className="font-mono text-[8px] text-brand-medium/60 mt-1 block">STOP-WORK TRUST</span>
        </div>

        <div className="bg-brand-panel border border-brand-faint p-4 rounded-sm flex flex-col justify-between">
          <span className="font-mono text-[9px] uppercase tracking-wider text-brand-medium block">CREW_RESPECT</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="font-display text-2xl font-extrabold text-brand-ink">{overview.avgMorale.toFixed(1)}</span>
            <span className="font-mono text-[10px] text-brand-medium">/ 5.0</span>
          </div>
          <span className="font-mono text-[8px] text-brand-medium/60 mt-1 block">SUPERVISOR RESPECT</span>
        </div>

        <div className="bg-brand-panel border border-brand-faint p-4 rounded-sm flex flex-col justify-between">
          <span className="font-mono text-[9px] uppercase tracking-wider text-brand-medium block">PARTICIPATION</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="font-display text-2xl font-extrabold text-brand-accent">{overview.participRate}%</span>
          </div>
          <span className="font-mono text-[8px] text-brand-medium/60 mt-1 block">MONTHLY TARGETS</span>
        </div>

        <div className="bg-brand-panel border border-brand-faint p-4 rounded-sm flex flex-col justify-between">
          <span className="font-mono text-[9px] uppercase tracking-wider text-brand-medium block">RISK_INDEX</span>
          <div className="mt-2 flex items-baseline">
            <span className={`font-mono text-xs font-bold uppercase border px-2 py-0.5 rounded-sm ${getRiskColor(overview.riskLevel)}`}>
              {overview.riskLevel}
            </span>
          </div>
          <span className="font-mono text-[8px] text-brand-medium/60 mt-1 block">BURNOUT SUSCEPTIBILITY</span>
        </div>

      </div>

      {/* 2. RECHARTS TRENDS GRAPHICS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LineChart Trends */}
        <div className="col-span-12 lg:col-span-8 bg-brand-panel p-5 border border-brand-faint rounded-sm">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6">
            <div>
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-brand-ink">8-Week Wellness Trends</h3>
              <p className="text-[10px] text-brand-medium font-mono">CORRELATING WORKLOAD STRESS AND PHYSICAL FATIGUE OVER TIME</p>
            </div>
            <div className="flex items-center gap-3 font-mono text-[9px]">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 bg-brand-accent rounded-full block"></span> STRESS
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 bg-brand-ink rounded-full block"></span> FATIGUE
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            {stats && stats.weeklyTrend ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.weeklyTrend} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(238, 238, 226, 0.05)" vertical={false} />
                  <XAxis dataKey="week" stroke="rgba(238, 238, 226, 0.3)" fontSize={9} tickLine={false} />
                  <YAxis domain={[1, 5]} stroke="rgba(238, 238, 226, 0.3)" fontSize={9} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181a', color: '#eeeee2', borderRadius: '4px', border: '1px solid rgba(238, 238, 226, 0.1)' }}
                    labelStyle={{ fontWeight: 'bold', fontSize: '10px', color: '#eeeee2' }}
                  />
                  <Line type="monotone" dataKey="stress" stroke="#ff4d00" strokeWidth={3} dot={{ r: 2 }} name="Stress" />
                  <Line type="monotone" dataKey="fatigue" stroke="#eeeee2" strokeWidth={3} dot={{ r: 2 }} name="Fatigue" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center font-mono text-xs text-brand-medium">LOADING WELLNESS TRENDS...</div>
            )}
          </div>
        </div>

        {/* BarChart Department Heatmap */}
        <div className="col-span-12 lg:col-span-4 bg-brand-panel p-5 border border-brand-faint rounded-sm">
          <div className="mb-6">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-brand-ink">Department Heatmap</h3>
            <p className="text-[10px] text-brand-medium font-mono">CRITICAL WORKLOAD STRESS BOUNDARIES</p>
          </div>

          <div className="h-64 w-full">
            {stats && stats.byDepartment ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={Object.keys(stats.byDepartment).map(key => ({
                  name: key.replace(' & Compliance', '').replace(' Management', '').substring(0, 10),
                  fatigue: stats.byDepartment[key].fatigueAvg,
                  stress: stats.byDepartment[key].stressAvg
                }))} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(238, 238, 226, 0.05)" vertical={false} />
                  <XAxis dataKey="name" stroke="rgba(238, 238, 226, 0.3)" fontSize={9} tickLine={false} />
                  <YAxis domain={[1, 5]} stroke="rgba(238, 238, 226, 0.3)" fontSize={9} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#18181a', color: '#eeeee2', borderRadius: '4px', border: '1px solid rgba(238, 238, 226, 0.1)' }} />
                  <Bar dataKey="stress" fill="#ff4d00" radius={[2, 2, 0, 0]} name="Stress" />
                  <Bar dataKey="fatigue" fill="rgba(238, 238, 226, 0.4)" radius={[2, 2, 0, 0]} name="Fatigue" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center font-mono text-xs text-brand-medium">LOADING HEATMAP...</div>
            )}
          </div>
        </div>

      </div>

      {/* 3. GEMINI AI POWERED ACTIONABLE CULTURE ASSESSMENT */}
      <div className="bg-brand-panel border border-brand-faint p-5 sm:p-6 rounded-sm space-y-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 opacity-[0.02] text-brand-accent pointer-events-none">
          <Brain className="w-64 h-64" />
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-faint/60 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-accent/15 border border-brand-accent/25 rounded-sm flex items-center justify-center text-brand-accent">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-brand-ink flex items-center gap-2">
                <span>Gemini AI Culture Assessment</span>
              </h2>
              <p className="text-[10px] text-brand-medium font-mono uppercase">REAL-TIME ACTIONABLE HEATING & STRESS INTERVENTIONS</p>
            </div>
          </div>
          <button
            onClick={triggerGeminiAssessment}
            disabled={isAnalyzing}
            className="w-full sm:w-auto bg-brand-accent hover:bg-opacity-95 disabled:opacity-50 text-white font-display font-bold px-4 py-2 text-xs tracking-wider uppercase transition-all rounded-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Running Deep Intelligence...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Trigger Fresh AI Analysis</span>
              </>
            )}
          </button>
        </div>

        {latestInsight ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Insight column */}
            <div className="col-span-12 lg:col-span-6 space-y-4">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[9px] text-brand-medium uppercase tracking-widest font-bold block">Overall Sentiment Status:</span>
                <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-sm border uppercase ${
                  latestInsight.overallSentiment === 'Concerning' || latestInsight.overallSentiment === 'Negative' ? 'bg-rose-950/20 text-rose-400 border-rose-900' :
                  latestInsight.overallSentiment === 'Neutral' ? 'bg-yellow-950/20 text-yellow-400 border-yellow-900' :
                  'bg-emerald-950/20 text-emerald-400 border-emerald-900'
                }`}>
                  {latestInsight.overallSentiment}
                </span>
              </div>

              <div className="bg-brand-bg/50 p-4 rounded-sm border border-brand-faint/80 space-y-1">
                <h3 className="font-mono text-[9px] uppercase tracking-wider text-brand-accent font-bold">Aggregated Summary</h3>
                <p className="text-brand-ink text-xs font-sans leading-relaxed">{latestInsight.summary}</p>
              </div>

              <div className="space-y-2">
                <h3 className="font-mono text-[9px] uppercase tracking-wider text-brand-accent font-bold">Critical Bottlenecks Detected</h3>
                <ul className="space-y-1.5">
                  {latestInsight.criticalIssues.map((issue, idx) => (
                    <li key={idx} className="flex gap-2 items-start text-xs text-brand-ink leading-relaxed">
                      <span className="font-mono text-brand-accent select-none">►</span>
                      <span>{issue}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right Recommendations column */}
            <div className="col-span-12 lg:col-span-6 space-y-4">
              <h3 className="font-mono text-[9px] uppercase tracking-wider text-brand-accent font-bold">Intervention Plan for Foremen</h3>
              
              <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
                {latestInsight.recommendations.map((rec, idx) => (
                  <div key={idx} className="bg-brand-bg/30 border border-brand-faint/50 p-3 rounded-sm space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[8px] font-bold uppercase tracking-widest text-brand-accent">{rec.category}</span>
                      <span className={`font-mono text-[8px] font-bold px-1.5 py-0.2 border rounded-sm uppercase ${
                        rec.priority === 'High' ? 'text-rose-400 border-rose-900 bg-rose-950/20' :
                        rec.priority === 'Medium' ? 'text-yellow-400 border-yellow-900 bg-yellow-950/20' :
                        'text-brand-medium border-brand-faint bg-brand-panel'
                      }`}>
                        {rec.priority} PRIORITY
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-brand-ink uppercase tracking-wide">{rec.title}</h4>
                    <p className="text-[11px] text-brand-medium leading-relaxed font-sans">{rec.description}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        ) : (
          <div className="text-center py-8 font-mono text-xs text-brand-medium">
            RUNNING COMPREHENSIVE AI ASSESSMENT AND FEEDBACK AGGREGATION...
          </div>
        )}
      </div>

      {/* 4. SINGAPORE CONSTRUCTION SITE TRACKING */}
      <div className="bg-brand-panel border border-brand-faint p-5 sm:p-6 rounded-sm space-y-6">
        <div className="border-b border-brand-faint/60 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-brand-ink">Project Sites & Participation</h2>
            <p className="text-[10px] text-brand-medium font-mono uppercase">MANAGE TRACKING SITES AND TARGET PERSONNELS</p>
          </div>
          <button
            onClick={() => setShowProjectManager(!showProjectManager)}
            className="w-full sm:w-auto font-mono text-[10px] uppercase tracking-wider bg-brand-bg hover:bg-brand-panel-light text-brand-ink border border-brand-faint px-3 py-1.5 rounded-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{showProjectManager ? 'Close Configuration' : 'Configure Sites & Targets'}</span>
          </button>
        </div>

        {/* Project Target Form overlay / slider pane */}
        {showProjectManager && (
          <div className="bg-brand-bg/50 border border-brand-faint p-4 rounded-sm space-y-4">
            <h3 className="font-mono text-[9px] uppercase tracking-widest text-brand-accent font-bold">Register / Update Target Personnel Size</h3>
            
            <form onSubmit={(e) => handleSaveProject(e)} className="flex flex-col sm:flex-row gap-4">
              <input 
                type="text"
                placeholder="E.g., Tanjong Pagar Site, Ping Yi Court..."
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                className="flex-1 bg-brand-panel border border-brand-faint rounded-sm px-3 py-2 text-xs font-mono text-brand-ink focus:outline-none focus:border-brand-accent"
              />
              <input 
                type="number"
                placeholder="Target Total Employees..."
                value={newProjectTotal}
                onChange={(e) => setNewProjectTotal(e.target.value !== '' ? Number(e.target.value) : '')}
                className="w-full sm:w-48 bg-brand-panel border border-brand-faint rounded-sm px-3 py-2 text-xs font-mono text-brand-ink focus:outline-none focus:border-brand-accent"
              />
              <button 
                type="submit"
                className="bg-brand-accent text-white font-display font-bold px-4 py-2 text-xs tracking-wider uppercase rounded-sm hover:bg-opacity-95 transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Add Site</span>
              </button>
            </form>

            {projectError && <div className="text-xs text-rose-400 font-mono">❌ {projectError}</div>}
            {projectSuccessMsg && <div className="text-xs text-emerald-400 font-mono">✔ {projectSuccessMsg}</div>}

            <div className="space-y-2 max-h-[160px] overflow-y-auto">
              {projects.map(proj => (
                <div key={proj.id} className="bg-brand-panel p-2.5 rounded-sm border border-brand-faint/80 flex items-center justify-between gap-4">
                  <div className="truncate pr-2">
                    <span className="font-mono text-xs font-bold text-brand-ink block truncate">{proj.name}</span>
                    <span className="font-mono text-[9px] text-brand-medium block">ID: {proj.id}</span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {editingProjectId === proj.id ? (
                      <div className="flex items-center gap-1.5">
                        <input 
                          type="number"
                          value={editingProjectTotal}
                          onChange={(e) => setEditingProjectTotal(e.target.value !== '' ? Number(e.target.value) : '')}
                          className="w-20 bg-brand-bg border border-brand-faint rounded-sm px-2 py-1 text-xs font-mono text-brand-ink focus:outline-none focus:border-brand-accent"
                          placeholder="Size"
                        />
                        <button
                          onClick={(e) => handleSaveProject(e, proj)}
                          className="p-1 text-emerald-400 hover:bg-brand-faint/20 rounded cursor-pointer"
                        >
                          <Save className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setEditingProjectId(null)}
                          className="p-1 text-brand-medium hover:bg-brand-faint/20 rounded cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-brand-medium">
                          Target: <strong className="text-brand-ink font-bold">{proj.totalEmployees}</strong>
                        </span>
                        <button
                          onClick={() => {
                            setEditingProjectId(proj.id);
                            setEditingProjectTotal(proj.totalEmployees);
                          }}
                          className="p-1 text-brand-medium hover:text-brand-accent cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    <button
                      onClick={() => {
                        if (window.confirm('Delete this site & stop monitoring?')) {
                          handleDeleteProject(proj.id);
                        }
                      }}
                      className="p-1 text-rose-500 hover:text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Live Grid layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map(proj => {
            const pct = proj.percentage || 0;
            const isHigh = pct >= 90;
            const isMedium = pct >= 50;
            
            const pctColor = isHigh ? 'bg-emerald-500' : isMedium ? 'bg-brand-accent' : 'bg-rose-500';
            const badgeStyle = isHigh ? 'bg-emerald-950/20 text-emerald-400 border-emerald-900' : isMedium ? 'bg-orange-950/20 text-orange-400 border-orange-900' : 'bg-rose-950/20 text-rose-400 border-rose-900';

            return (
              <div key={proj.id} className="p-4 border border-brand-faint bg-brand-bg/25 rounded-sm flex flex-col justify-between space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-xs font-bold uppercase text-brand-ink truncate max-w-[200px]">{proj.name}</h4>
                    <p className="text-[9px] text-brand-medium font-mono uppercase mt-0.5">MONTHLY PULSE</p>
                  </div>
                  <span className={`font-mono text-[8px] font-bold px-2 py-0.5 border rounded-sm ${badgeStyle}`}>
                    {pct >= 90 ? 'HIGH' : pct >= 50 ? 'STEADY' : 'CRITICAL'}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-baseline font-mono text-[10px]">
                    <span className="text-brand-medium">FILINGS RATE:</span>
                    <span className="text-brand-ink font-bold">
                      {proj.participatedCount} / {proj.totalEmployees} ({pct}%)
                    </span>
                  </div>
                  
                  <div className="w-full bg-brand-faint h-1.5 rounded-sm overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-1000 ${pctColor}`}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}

          {projects.length === 0 && (
            <div className="col-span-2 text-center py-8 font-mono text-xs text-brand-medium">
              NO REGISTERED MONITORING PROJECTS. CONFIGURE SITES ABOVE TO COMMENCE TRACKING.
            </div>
          )}
        </div>
      </div>

      {/* 5. CONFIDENTIAL RECENT COMMENTS LOGS */}
      <div className="bg-brand-panel border border-brand-faint p-5 sm:p-6 rounded-sm">
        <div className="border-b border-brand-faint/60 pb-4 mb-6">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-brand-ink">Recent Anonymous Field Logs</h2>
          <p className="text-[10px] text-brand-medium font-mono uppercase">RANDOMIZED SEQUENCE WITH STRIPPED TIMESTAMPS</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {stats && stats.recentComments && stats.recentComments.length > 0 ? (
            stats.recentComments.map((comment, idx) => {
              const isConcerning = comment.sentiment === 'Concerning' || comment.sentiment === 'Negative';
              const sentimentBadge = isConcerning ? 'text-rose-400 border-rose-900 bg-rose-950/20' : 'text-emerald-400 border-emerald-900 bg-emerald-950/20';

              return (
                <div 
                  key={idx}
                  className="bg-brand-bg/45 border border-brand-faint/80 p-4 rounded-sm flex flex-col justify-between gap-4 h-36"
                >
                  <p className="text-xs text-brand-ink line-clamp-3 leading-relaxed font-sans italic">
                    "{comment.text}"
                  </p>
                  <div className="flex justify-between items-center border-t border-brand-faint/40 pt-2 shrink-0 font-mono text-[9px]">
                    <span className="text-brand-medium">DEPT: {comment.category || 'GENERAL'}</span>
                    <span className={`font-bold px-1.5 py-0.2 border rounded-sm uppercase ${sentimentBadge}`}>
                      {comment.sentiment}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-12 text-center py-8 font-mono text-xs text-brand-medium">
              NO ANONYMOUS FIELD LOGS TRANSMITTED IN ACTIVE BUFFER.
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
