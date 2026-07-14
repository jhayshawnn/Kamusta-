import React from 'react';
import { Shield, ChevronRight, Lock, AlertCircle, Check, RefreshCw } from 'lucide-react';

interface CrewPortalProps {
  surveyStep: number;
  setSurveyStep: (step: number) => void;
  projects: any[];
  surveyProject: string;
  setSurveyProject: (project: string) => void;
  surveyRole: string;
  setSurveyRole: (role: string) => void;
  surveyDept: string;
  setSurveyDept: (dept: string) => void;
  surveyExperience: string;
  setSurveyExperience: (experience: string) => void;
  surveyAnswers: Record<string, number | boolean | string>;
  setSurveyAnswers: React.Dispatch<React.SetStateAction<Record<string, number | boolean | string>>>;
  formValidationMsg: string;
  isSubmitting: boolean;
  handleSurveySubmit: (e: React.FormEvent) => void;
  resetSurveyForm: () => void;
  departments: string[];
  roles: string[];
  experienceOptions: string[];
}

export default function CrewPortal({
  surveyStep,
  setSurveyStep,
  projects,
  surveyProject,
  setSurveyProject,
  surveyRole,
  setSurveyRole,
  surveyDept,
  setSurveyDept,
  surveyExperience,
  setSurveyExperience,
  surveyAnswers,
  setSurveyAnswers,
  formValidationMsg,
  isSubmitting,
  handleSurveySubmit,
  resetSurveyForm,
  departments,
  roles,
  experienceOptions
}: CrewPortalProps) {
  
  if (surveyStep === 0) {
    return (
      <div className="bg-brand-panel border border-brand-faint p-6 sm:p-8 rounded-sm relative overflow-hidden">
        <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 opacity-[0.03] text-brand-accent pointer-events-none">
          <Shield className="w-64 h-64" />
        </div>
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="flex items-center gap-2 bg-brand-accent/15 border border-brand-accent/25 w-fit px-3 py-1 rounded-sm text-[10px] font-mono text-brand-accent">
            <Lock className="w-3.5 h-3.5" /> CREW CONFIDENTIAL SHIELD ACTIVE
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-wide text-brand-ink">
            Kamusta ka? <span className="text-brand-accent">(How are you?)</span>
          </h2>
          <p className="text-xs sm:text-sm text-brand-medium leading-relaxed font-sans">
            Work can be physically demanding and mentally exhausting. "Kamusta ka?" is our way of checking in on you. Your honest, anonymous weekly pulse helps management coordinate shaded rest breaks, stress-relieving sports leagues (like Hyrox, Basketball, or Badminton), and real-time support. We track zero personal indicators. No logins, no names, no employee IDs.
          </p>
          
          <button 
            onClick={() => setSurveyStep(1)}
            className="mt-4 bg-brand-accent hover:bg-opacity-95 text-white font-display font-bold px-6 py-3 text-xs tracking-wider uppercase transition-all rounded-sm shadow-md flex items-center gap-2 cursor-pointer"
          >
            <span>Launch Confidential Pulse</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  if (surveyStep === 2) {
    return (
      <div className="bg-brand-panel border border-brand-faint p-8 rounded-sm text-center space-y-5">
        <div className="w-12 h-12 bg-brand-accent/15 text-brand-accent rounded-full border border-brand-accent/20 flex items-center justify-center mx-auto shadow-sm">
          <Check className="w-6 h-6 stroke-[3]" />
        </div>
        <div className="space-y-2">
          <h2 className="font-display text-lg font-bold text-brand-ink uppercase tracking-wide">Survey Cast Completely Anonymously</h2>
          <p className="text-xs text-brand-medium max-w-sm mx-auto leading-relaxed">
            Thank you! Your feedback has been safely filed and blended into our site metrics. No crew names or individual profiles are recorded.
          </p>
        </div>
        <div className="pt-2">
          <button 
            onClick={resetSurveyForm}
            className="font-mono text-[10px] uppercase tracking-wider text-brand-accent border border-brand-accent/30 hover:bg-brand-accent/5 px-4 py-2 transition-all cursor-pointer rounded-sm"
          >
            [ Cast Another Survey (Demo Mode) ]
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-brand-panel border border-brand-faint p-5 sm:p-6 rounded-sm relative">
      <div className="flex items-center justify-between border-b border-brand-faint/60 pb-4 mb-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-brand-accent/10 border border-brand-accent/20 flex items-center justify-center text-brand-accent">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold text-brand-ink uppercase tracking-wider">Confidential Pulse Survey</h2>
            <p className="text-[10px] text-brand-medium font-mono uppercase">Decentralized logging / no-tracker</p>
          </div>
        </div>
        <button 
          onClick={() => setSurveyStep(0)} 
          className="font-mono text-[10px] text-brand-medium hover:text-brand-ink hover:underline cursor-pointer"
        >
          [ Cancel ]
        </button>
      </div>

      <form onSubmit={handleSurveySubmit} className="space-y-6">
        
        {/* Context Selection Card */}
        <div className="bg-brand-bg/50 border border-brand-faint/60 p-4 rounded-sm space-y-3">
          <h4 className="font-mono text-[10px] uppercase tracking-widest text-brand-accent font-bold">0. Context Selection</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="space-y-1.5">
              <label className="font-mono text-[10px] text-brand-medium uppercase">Active Site</label>
              <select
                value={surveyProject}
                onChange={(e) => setSurveyProject(e.target.value)}
                className="bg-brand-panel border border-brand-faint text-brand-ink px-2.5 py-2 font-mono text-xs w-full focus:outline-none focus:border-brand-accent rounded-sm"
              >
                <option value="">SELECT SITE...</option>
                {projects.map(proj => (
                  <option key={proj.id} value={proj.name}>{proj.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-[10px] text-brand-medium uppercase">Department</label>
              <select
                value={surveyDept}
                onChange={(e) => setSurveyDept(e.target.value)}
                className="bg-brand-panel border border-brand-faint text-brand-ink px-2.5 py-2 font-mono text-xs w-full focus:outline-none focus:border-brand-accent rounded-sm"
              >
                <option value="">SELECT DEPT...</option>
                {departments.map(d => (
                  <option key={d} value={d}>{d.toUpperCase()}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-[10px] text-brand-medium uppercase">Role</label>
              <select
                value={surveyRole}
                onChange={(e) => setSurveyRole(e.target.value)}
                className="bg-brand-panel border border-brand-faint text-brand-ink px-2.5 py-2 font-mono text-xs w-full focus:outline-none focus:border-brand-accent rounded-sm"
              >
                <option value="">SELECT ROLE...</option>
                {roles.map(r => (
                  <option key={r} value={r}>{r.toUpperCase()}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-[10px] text-brand-medium uppercase">Experience</label>
              <select
                value={surveyExperience}
                onChange={(e) => setSurveyExperience(e.target.value)}
                className="bg-brand-panel border border-brand-faint text-brand-ink px-2.5 py-2 font-mono text-xs w-full focus:outline-none focus:border-brand-accent rounded-sm"
              >
                <option value="">SELECT EXP...</option>
                {experienceOptions.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

          </div>
        </div>

        {/* Dynamic Sliders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          
          {/* 1A. PHYSICAL_FATIGUE */}
          <div className="bg-brand-bg/40 border border-brand-faint/60 p-4 rounded-sm space-y-3">
            <div className="flex justify-between items-start">
              <h3 className="font-mono text-xs uppercase tracking-wider text-brand-ink">1A. PHYSICAL_FATIGUE</h3>
              <span className="font-mono text-xs font-bold text-brand-accent bg-brand-accent/10 px-2 py-0.5 border border-brand-accent/20">
                LVL_0{surveyAnswers.fatigue}
              </span>
            </div>
            <p className="text-[11px] text-brand-medium">Post-shift fatigue or exhaustion rating.</p>
            <input 
              type="range" 
              min="1" 
              max="5" 
              step="1"
              value={surveyAnswers.fatigue as number}
              onChange={(e) => setSurveyAnswers(prev => ({ ...prev, fatigue: Number(e.target.value) }))}
              className="w-full accent-brand-accent cursor-pointer h-1.5 bg-brand-faint/50 rounded appearance-none"
            />
            <div className="flex justify-between font-mono text-[9px] text-brand-medium">
              <span>LVL_01 (FRESH)</span>
              <span>LVL_05 (MAX)</span>
            </div>
          </div>

          {/* 1B. SLEEP_RECOVERY */}
          <div className="bg-brand-bg/40 border border-brand-faint/60 p-4 rounded-sm space-y-3">
            <div className="flex justify-between items-start">
              <h3 className="font-mono text-xs uppercase tracking-wider text-brand-ink">1B. SLEEP_RECOVERY</h3>
              <span className="font-mono text-xs font-bold text-brand-accent bg-brand-accent/10 px-2 py-0.5 border border-brand-accent/20">
                LVL_0{surveyAnswers.sleep}
              </span>
            </div>
            <p className="text-[11px] text-brand-medium">Rest quality and sleep adequacy assessment.</p>
            <input 
              type="range" 
              min="1" 
              max="5" 
              step="1"
              value={surveyAnswers.sleep as number}
              onChange={(e) => setSurveyAnswers(prev => ({ ...prev, sleep: Number(e.target.value) }))}
              className="w-full accent-brand-accent cursor-pointer h-1.5 bg-brand-faint/50 rounded appearance-none"
            />
            <div className="flex justify-between font-mono text-[9px] text-brand-medium">
              <span>LVL_01 (POOR)</span>
              <span>LVL_05 (DEEP)</span>
            </div>
          </div>

          {/* 2A. WORKLOAD_PRESSURE */}
          <div className="bg-brand-bg/40 border border-brand-faint/60 p-4 rounded-sm space-y-3">
            <div className="flex justify-between items-start">
              <h3 className="font-mono text-xs uppercase tracking-wider text-brand-ink">2A. WORKLOAD_PRESSURE</h3>
              <span className="font-mono text-xs font-bold text-brand-accent bg-brand-accent/10 px-2 py-0.5 border border-brand-accent/20">
                LVL_0{surveyAnswers.stress}
              </span>
            </div>
            <p className="text-[11px] text-brand-medium">Mental strain and overload stress this period.</p>
            <input 
              type="range" 
              min="1" 
              max="5" 
              step="1"
              value={surveyAnswers.stress as number}
              onChange={(e) => setSurveyAnswers(prev => ({ ...prev, stress: Number(e.target.value) }))}
              className="w-full accent-brand-accent cursor-pointer h-1.5 bg-brand-faint/50 rounded appearance-none"
            />
            <div className="flex justify-between font-mono text-[9px] text-brand-medium">
              <span>STABLE</span>
              <span>CRITICAL</span>
            </div>
          </div>

          {/* 2B. EMOTIONAL_WELLBEING */}
          <div className="bg-brand-bg/40 border border-brand-faint/60 p-4 rounded-sm space-y-3">
            <div className="flex justify-between items-start">
              <h3 className="font-mono text-xs uppercase tracking-wider text-brand-ink">2B. EMOTIONAL_WELLBEING</h3>
              <span className="font-mono text-xs font-bold text-brand-accent bg-brand-accent/10 px-2 py-0.5 border border-brand-accent/20">
                LVL_0{surveyAnswers.emotional}
              </span>
            </div>
            <p className="text-[11px] text-brand-medium">Rate feelings of anxiety or being overwhelmed.</p>
            <input 
              type="range" 
              min="1" 
              max="5" 
              step="1"
              value={surveyAnswers.emotional as number}
              onChange={(e) => setSurveyAnswers(prev => ({ ...prev, emotional: Number(e.target.value) }))}
              className="w-full accent-brand-accent cursor-pointer h-1.5 bg-brand-faint/50 rounded appearance-none"
            />
            <div className="flex justify-between font-mono text-[9px] text-brand-medium">
              <span>CALM</span>
              <span>BURNOUT</span>
            </div>
          </div>

          {/* 3. SITE_SAFETY */}
          <div className="bg-brand-bg/40 border border-brand-faint/60 p-4 rounded-sm space-y-3">
            <div className="flex justify-between items-start">
              <h3 className="font-mono text-xs uppercase tracking-wider text-brand-ink">3. SITE_SAFETY</h3>
              <span className="font-mono text-xs font-bold text-brand-accent bg-brand-accent/10 px-2 py-0.5 border border-brand-accent/20">
                LVL_0{surveyAnswers.safety}
              </span>
            </div>
            <p className="text-[11px] text-brand-medium">Confidence in stop-work authority and voice.</p>
            <input 
              type="range" 
              min="1" 
              max="5" 
              step="1"
              value={surveyAnswers.safety as number}
              onChange={(e) => setSurveyAnswers(prev => ({ ...prev, safety: Number(e.target.value) }))}
              className="w-full accent-brand-accent cursor-pointer h-1.5 bg-brand-faint/50 rounded appearance-none"
            />
            <div className="flex justify-between font-mono text-[9px] text-brand-medium">
              <span>FEARFUL</span>
              <span>SUPPORTED</span>
            </div>
          </div>

          {/* 4A. CREW_SUPPORT */}
          <div className="bg-brand-bg/40 border border-brand-faint/60 p-4 rounded-sm space-y-3">
            <div className="flex justify-between items-start">
              <h3 className="font-mono text-xs uppercase tracking-wider text-brand-ink">4A. SUPERVISOR_RESPECT</h3>
              <span className="font-mono text-xs font-bold text-brand-accent bg-brand-accent/10 px-2 py-0.5 border border-brand-accent/20">
                LVL_0{surveyAnswers.morale}
              </span>
            </div>
            <p className="text-[11px] text-brand-medium">Do supervisors show genuine respect and value crew?</p>
            <input 
              type="range" 
              min="1" 
              max="5" 
              step="1"
              value={surveyAnswers.morale as number}
              onChange={(e) => setSurveyAnswers(prev => ({ ...prev, morale: Number(e.target.value) }))}
              className="w-full accent-brand-accent cursor-pointer h-1.5 bg-brand-faint/50 rounded appearance-none"
            />
            <div className="flex justify-between font-mono text-[9px] text-brand-medium">
              <span>IGNORED</span>
              <span>VALUED</span>
            </div>
          </div>

          {/* 4B. TEAM_CONNECTION */}
          <div className="bg-brand-bg/40 border border-brand-faint/60 p-4 rounded-sm space-y-3">
            <div className="flex justify-between items-start">
              <h3 className="font-mono text-xs uppercase tracking-wider text-brand-ink">4B. TEAM_CONNECTION</h3>
              <span className="font-mono text-xs font-bold text-brand-accent bg-brand-accent/10 px-2 py-0.5 border border-brand-accent/20">
                LVL_0{surveyAnswers.belonging}
              </span>
            </div>
            <p className="text-[11px] text-brand-medium">Belonging and safety trust among shiftmates.</p>
            <input 
              type="range" 
              min="1" 
              max="5" 
              step="1"
              value={surveyAnswers.belonging as number}
              onChange={(e) => setSurveyAnswers(prev => ({ ...prev, belonging: Number(e.target.value) }))}
              className="w-full accent-brand-accent cursor-pointer h-1.5 bg-brand-faint/50 rounded appearance-none"
            />
            <div className="flex justify-between font-mono text-[9px] text-brand-medium">
              <span>ISOLATED</span>
              <span>CONNECTED</span>
            </div>
          </div>

          {/* 5. REST_FACILITIES_SUPPORT */}
          <div className="bg-brand-bg/40 border border-brand-faint/60 p-4 rounded-sm space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-wider text-brand-ink">5. REST_SUPPORT</h3>
            <p className="text-[11px] text-brand-medium">Adequate shaded breaks & fresh hydration at work zone.</p>
            <div className="flex gap-4">
              <label className="flex-1 flex items-center gap-2.5 cursor-pointer bg-brand-bg/50 hover:bg-brand-panel-light p-3 border border-brand-faint rounded-sm transition-all text-xs font-mono select-none">
                <input 
                  type="radio" 
                  name="support" 
                  checked={surveyAnswers.support === true}
                  onChange={() => setSurveyAnswers(prev => ({ ...prev, support: true }))}
                  className="accent-brand-accent w-4 h-4"
                />
                <span>[YES] SUFFICIENT</span>
              </label>
              <label className="flex-1 flex items-center gap-2.5 cursor-pointer bg-brand-bg/50 hover:bg-brand-panel-light p-3 border border-brand-faint rounded-sm transition-all text-xs font-mono select-none">
                <input 
                  type="radio" 
                  name="support" 
                  checked={surveyAnswers.support === false}
                  onChange={() => setSurveyAnswers(prev => ({ ...prev, support: false }))}
                  className="accent-brand-accent w-4 h-4"
                />
                <span>[NO] DEFICIENT</span>
              </label>
            </div>
          </div>

          {/* 6. Confidential comments */}
          <div className="bg-brand-bg/40 border border-brand-faint/60 p-4 rounded-sm space-y-3 md:col-span-2">
            <h3 className="font-mono text-xs uppercase tracking-wider text-brand-ink">6. TOOLBOX_LOG_ANN</h3>
            <p className="text-[11px] text-brand-medium">Share specific physical/mental details or hazards. To secure anonymity, do not write names.</p>
            <textarea 
              placeholder="INPUT DATA... (METADATA STRIPPED)"
              value={surveyAnswers.comments as string}
              onChange={(e) => setSurveyAnswers(prev => ({ ...prev, comments: e.target.value }))}
              className="w-full bg-brand-bg border border-brand-faint p-3 font-mono text-xs text-brand-ink h-20 focus:outline-none focus:border-brand-accent transition-all rounded-sm resize-none"
              maxLength={500}
            />
          </div>

        </div>

        {formValidationMsg && (
          <div className="bg-rose-950/30 border border-rose-800 text-rose-300 p-4 rounded-sm text-xs flex items-center gap-2 font-mono">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{formValidationMsg}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-brand-faint/60">
          <div className="flex items-center gap-2 text-brand-medium text-[10px] font-mono leading-normal">
            <Shield className="w-4 h-4 text-brand-accent shrink-0 animate-pulse" />
            <span>Zero storage of IP addresses, browser tracers, or devices.</span>
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto bg-brand-accent hover:bg-opacity-95 text-white font-display font-black py-3 px-6 text-xs tracking-widest uppercase transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer rounded-sm"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Sending Securely...</span>
              </>
            ) : (
              <span>Submit Secure Pulse</span>
            )}
          </button>
        </div>

      </form>
    </div>
  );
}
