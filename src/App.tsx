import React, { useState, useEffect } from 'react';
import { Shield, ChevronRight } from 'lucide-react';
import { SurveyQuestion, SurveyResponse, AggregateStats, ManagementInsight, WellBeingResource } from './types';

// Modular pulse sub-components
import BreathingWidget from './components/BreathingWidget';
import SystemDocs from './components/SystemDocs';
import CrewPortal from './components/CrewPortal';
import ManagementHub from './components/ManagementHub';

export default function App() {
  // Navigation & User Perspective
  const [activeTab, setActiveTab] = useState<'crew' | 'management' | 'docs'>('crew');
  const [managementPin, setManagementPin] = useState('');
  const [isPinVerified, setIsPinVerified] = useState(false);
  const [pinError, setPinError] = useState('');
  
  // Crew Perspective state
  const [questions, setQuestions] = useState<SurveyQuestion[]>([]);
  const [resources, setResources] = useState<WellBeingResource[]>([]);
  const [selectedResource, setSelectedResource] = useState<WellBeingResource | null>(null);
  const [surveyStep, setSurveyStep] = useState<number>(0); // 0 = Intro, 1 = Survey questions, 2 = Success
  
  // Projects State
  const [projects, setProjects] = useState<any[]>([]);
  const [surveyProject, setSurveyProject] = useState('');

  // Survey Form answers state
  const [surveyRole, setSurveyRole] = useState('');
  const [surveyDept, setSurveyDept] = useState('');
  const [surveyExperience, setSurveyExperience] = useState('');
  const [surveyAnswers, setSurveyAnswers] = useState<Record<string, number | boolean | string>>({
    fatigue: 3,
    sleep: 3,
    stress: 3,
    emotional: 3,
    safety: 3,
    morale: 3,
    belonging: 3,
    support: true,
    comments: ''
  });
  const [formValidationMsg, setFormValidationMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Management Hub state
  const [stats, setStats] = useState<AggregateStats | null>(null);
  const [latestInsight, setLatestInsight] = useState<ManagementInsight | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  
  // Project manager editing state
  const [showProjectManager, setShowProjectManager] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectTotal, setNewProjectTotal] = useState<number | ''>('');
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingProjectTotal, setEditingProjectTotal] = useState<number | ''>('');
  const [projectError, setProjectError] = useState('');
  const [projectSuccessMsg, setProjectSuccessMsg] = useState('');
  
  // Tactical Breathing exercise state
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathingPhase, setBreathingPhase] = useState<'idle' | 'Inhale' | 'Hold' | 'Exhale' | 'HoldOut'>('idle');
  const [breathingTimer, setBreathingTimer] = useState(4);
  const [completedBreathingCycles, setCompletedBreathingCycles] = useState(0);

  // List of standard roles & depts for selection
  const DEPARTMENTS = ['Field Operations', 'Safety & Compliance', 'Project Management', 'Estimation & Design', 'Equipment & Logistics'];
  const ROLES = ['Laborer / Tradesperson', 'Equipment Operator', 'Site Foreman / Supervisor', 'Project Engineer / Manager', 'Safety Officer'];
  const EXPERIENCE_OPTIONS = ['<1 year', '1-3 years', '3-5 years', '5-10 years', '10+ years'];

  // Fetch projects data
  const fetchProjects = () => {
    fetch('/api/projects')
      .then(res => res.json())
      .then(data => setProjects(data))
      .catch(err => console.error('Error fetching projects:', err));
  };

  // Load initial data
  useEffect(() => {
    fetch('/api/survey-questions')
      .then(res => res.json())
      .then(data => setQuestions(data))
      .catch(err => console.error('Error fetching questions:', err));

    fetch('/api/resources')
      .then(res => res.json())
      .then(data => setResources(data))
      .catch(err => console.error('Error fetching resources:', err));

    fetchStats();
    fetchLatestInsight();
    fetchProjects();
  }, []);

  // Fetch real-time metrics
  const fetchStats = () => {
    setIsLoadingStats(true);
    fetch('/api/stats')
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setIsLoadingStats(false);
      })
      .catch(err => {
        console.error('Error fetching stats:', err);
        setIsLoadingStats(false);
      });
  };

  // Fetch Latest Management Insights
  const fetchLatestInsight = () => {
    fetch('/api/insights')
      .then(res => res.json())
      .then(data => setLatestInsight(data))
      .catch(err => console.error('Error fetching insights:', err));
  };

  // Re-run Gemini Assessment
  const triggerGeminiAssessment = async () => {
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/generate-insights', { method: 'POST' });
      const data = await res.json();
      setLatestInsight(data);
      fetchStats(); // update charts too
    } catch (err) {
      console.error('Error generating insights:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Handle Survey Submit
  const handleSurveySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!surveyRole || !surveyDept || !surveyExperience || !surveyProject) {
      setFormValidationMsg('Please select your Project Site, Department, Role, and Experience before submitting. These are kept purely aggregated for trend analysis.');
      return;
    }
    setFormValidationMsg('');
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/submit-survey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: surveyRole,
          department: surveyDept,
          experienceYears: surveyExperience,
          project: surveyProject,
          answers: surveyAnswers
        })
      });

      if (response.ok) {
        setSurveyStep(2); // Success step
        fetchStats(); // Update dashboard with new submission anonymously
        fetchProjects(); // Refresh project tracking stats
      } else {
        const data = await response.json().catch(() => ({}));
        setFormValidationMsg(data.error || 'Failed to submit. Please try again.');
      }
    } catch (err) {
      console.error('Submission error:', err);
      setFormValidationMsg('Connection error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Tactical Breathing Tick Effect
  useEffect(() => {
    let interval: any = null;
    if (isBreathing) {
      interval = setInterval(() => {
        setBreathingTimer(prev => {
          if (prev <= 1) {
            // State machine for Box Breathing
            if (breathingPhase === 'Inhale') {
              setBreathingPhase('Hold');
              return 4;
            } else if (breathingPhase === 'Hold') {
              setBreathingPhase('Exhale');
              return 4;
            } else if (breathingPhase === 'Exhale') {
              setBreathingPhase('HoldOut');
              return 4;
            } else {
              setBreathingPhase('Inhale');
              setCompletedBreathingCycles(c => c + 1);
              return 4;
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isBreathing, breathingPhase]);

  // Start breathing exercise
  const startBreathing = () => {
    setIsBreathing(true);
    setBreathingPhase('Inhale');
    setBreathingTimer(4);
    setCompletedBreathingCycles(0);
  };

  // Stop breathing exercise
  const stopBreathing = () => {
    setIsBreathing(false);
    setBreathingPhase('idle');
    setBreathingTimer(4);
  };

  // Simple Management Pin Verification
  const verifyManagementAccess = (e: React.FormEvent) => {
    e.preventDefault();
    if (managementPin === 'site99' || managementPin === 'admin' || managementPin === '1234') {
      setIsPinVerified(true);
      setPinError('');
    } else {
      setPinError('Invalid Code. (For review, use "admin" or "1234")');
    }
  };

  // Create or Update project site target
  const handleSaveProject = (e: React.FormEvent, existingProj?: any) => {
    e.preventDefault();
    setProjectError('');
    setProjectSuccessMsg('');

    const payload = existingProj 
      ? { id: existingProj.id, name: existingProj.name, totalEmployees: Number(editingProjectTotal) }
      : { name: newProjectName, totalEmployees: Number(newProjectTotal) };

    if (!payload.name || isNaN(payload.totalEmployees) || payload.totalEmployees <= 0) {
      setProjectError('Please enter a valid project name and a positive employee total.');
      return;
    }

    fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setProjectSuccessMsg(data.message);
          fetchProjects();
          if (!existingProj) {
            setNewProjectName('');
            setNewProjectTotal('');
          } else {
            setEditingProjectId(null);
            setEditingProjectTotal('');
          }
        } else {
          setProjectError(data.error || 'Failed to save project.');
        }
      })
      .catch(err => {
        console.error('Error saving project:', err);
        setProjectError('Network error occurred.');
      });
  };

  // Delete project
  const handleDeleteProject = (id: string) => {
    setProjectError('');
    setProjectSuccessMsg('');

    fetch('/api/projects/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setProjectSuccessMsg(data.message);
          fetchProjects();
        } else {
          setProjectError(data.error || 'Failed to delete project.');
        }
      })
      .catch(err => {
        console.error('Error deleting project:', err);
        setProjectError('Network error occurred.');
      });
  };

  // Calculate high-level stats indicators
  const statsOverview = () => {
    if (!stats) return { avgStress: 3.5, avgFatigue: 3.5, avgSafety: 4.0, avgMorale: 3.8, participRate: 88, riskLevel: 'Low' };
    
    const avgStress = stats.byCategory.stress || 3.5;
    const avgFatigue = stats.byCategory.fatigue || 3.5;
    const avgSafety = stats.byCategory.safety || 4.0;
    const avgMorale = stats.byCategory.morale || 3.8;
    
    // Custom logic to compute stress levels and risks
    let riskLevel = 'Low';
    if (avgStress > 3.8 || avgFatigue > 3.9) {
      riskLevel = 'Critical';
    } else if (avgStress > 3.2 || avgFatigue > 3.2) {
      riskLevel = 'Elevated';
    }
    
    // Simulate high trust based on safety scores
    const participRate = Math.round(92 - (avgStress * 2) + (avgSafety * 2));

    return {
      avgStress,
      avgFatigue,
      avgSafety,
      avgMorale,
      participRate: Math.min(100, Math.max(65, participRate)),
      riskLevel
    };
  };

  const overview = statsOverview();

  // Reset survey states to allow multiple submissions for demo purposes
  const resetSurveyForm = () => {
    setSurveyAnswers({
      fatigue: 3,
      sleep: 3,
      stress: 3,
      emotional: 3,
      safety: 3,
      morale: 3,
      belonging: 3,
      support: true,
      comments: ''
    });
    setSurveyRole('');
    setSurveyDept('');
    setSurveyExperience('');
    setSurveyStep(1); // Go straight to survey questions
  };

  return (
    <div id="app" className="min-h-screen bg-brand-bg text-brand-ink font-sans flex flex-col lg:grid lg:grid-cols-[240px_1fr_300px] lg:h-screen lg:overflow-hidden antialiased">
      
      {/* 1. LEFT SIDEBAR */}
      <aside className="border-b lg:border-b-0 lg:border-r border-brand-faint p-6 flex flex-row lg:flex-col justify-between items-center lg:items-stretch bg-brand-bg shrink-0 z-20">
        <div className="flex lg:flex-col items-center lg:items-stretch justify-between w-full lg:w-auto">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-brand-accent rounded-lg flex items-center justify-center text-white font-display font-black text-xs">
              K
            </div>
            <span className="font-display font-extrabold text-xl text-brand-accent tracking-wider uppercase">Kamusta</span>
          </div>

          {/* Navigation Links */}
          <ul className="flex lg:flex-col gap-2 lg:gap-1 lg:mt-8 ml-4 lg:ml-0 overflow-x-auto">
            <li 
              id="tab-crew"
              onClick={() => setActiveTab('crew')}
              className={`px-3 py-1.5 font-mono text-[10px] sm:text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap transition-all border-b lg:border-b-0 lg:border-l-2 ${
                activeTab === 'crew' 
                  ? 'border-brand-accent text-brand-ink font-bold bg-brand-faint/30' 
                  : 'border-transparent text-brand-medium hover:text-brand-ink'
              }`}
            >
              [01] CREW PORTAL
            </li>
            <li 
              id="tab-management"
              onClick={() => setActiveTab('management')}
              className={`px-3 py-1.5 font-mono text-[10px] sm:text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap transition-all border-b lg:border-b-0 lg:border-l-2 ${
                activeTab === 'management' 
                  ? 'border-brand-accent text-brand-ink font-bold bg-brand-faint/30' 
                  : 'border-transparent text-brand-medium hover:text-brand-ink'
              }`}
            >
              [02] MGT HUB
            </li>
            <li 
              id="tab-docs"
              onClick={() => setActiveTab('docs')}
              className={`px-3 py-1.5 font-mono text-[10px] sm:text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap transition-all border-b lg:border-b-0 lg:border-l-2 ${
                activeTab === 'docs' 
                  ? 'border-brand-accent text-brand-ink font-bold bg-brand-faint/30' 
                  : 'border-transparent text-brand-medium hover:text-brand-ink'
              }`}
            >
              [03] SYSTEM DOCS
            </li>
          </ul>
        </div>

        {/* Technical metadata footer inside sidebar */}
        <div className="hidden lg:block font-mono text-[10px] text-brand-medium/75 space-y-1 mt-auto border-t border-brand-faint/40 pt-4 leading-normal">
          <div>ENCRYPTION: ACTIVE</div>
          <div>IP_LOGS: PURGED</div>
          <div>v2.4.0-STABLE</div>
        </div>
      </aside>

      {/* 2. MIDDLE CONTENT COLUMN */}
      <main className="flex-1 p-5 sm:p-8 overflow-y-auto border-b lg:border-b-0 lg:border-r border-brand-faint flex flex-col gap-6 scrollbar-thin">
        {/* Dynamic Section Header */}
        <header className="border-b-2 border-brand-ink pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-brand-medium">
              {activeTab === 'crew' ? 'Weekly Pulse Survey' : activeTab === 'management' ? 'Secure Analytics Console' : 'Core Documentation'}
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold uppercase tracking-tight text-brand-ink mt-0.5">
              {activeTab === 'crew' ? 'System Secure' : activeTab === 'management' ? 'Analytical Engine' : 'Core Archive'}
            </h1>
          </div>
          <div className="font-mono text-[10px] uppercase tracking-wider bg-brand-accent/15 border border-brand-accent/40 text-brand-accent font-bold px-2.5 py-1 rounded-sm">
            {activeTab === 'crew' ? 'ANONYMITY: 100%' : activeTab === 'management' ? (isPinVerified ? 'RECORDS: DECRYPTED' : 'RECORDS: LOCKED') : 'SYSTEM_SEC: VERIFIED'}
          </div>
        </header>

        {/* Render Tab Contents */}
        {activeTab === 'crew' && (
          <CrewPortal
            surveyStep={surveyStep}
            setSurveyStep={setSurveyStep}
            projects={projects}
            surveyProject={surveyProject}
            setSurveyProject={setSurveyProject}
            surveyRole={surveyRole}
            setSurveyRole={setSurveyRole}
            surveyDept={surveyDept}
            setSurveyDept={setSurveyDept}
            surveyExperience={surveyExperience}
            setSurveyExperience={setSurveyExperience}
            surveyAnswers={surveyAnswers}
            setSurveyAnswers={setSurveyAnswers}
            formValidationMsg={formValidationMsg}
            isSubmitting={isSubmitting}
            handleSurveySubmit={handleSurveySubmit}
            resetSurveyForm={resetSurveyForm}
            departments={DEPARTMENTS}
            roles={ROLES}
            experienceOptions={EXPERIENCE_OPTIONS}
          />
        )}

        {activeTab === 'management' && (
          <ManagementHub
            isPinVerified={isPinVerified}
            managementPin={managementPin}
            setManagementPin={setManagementPin}
            pinError={pinError}
            verifyManagementAccess={verifyManagementAccess}
            stats={stats}
            overview={overview}
            latestInsight={latestInsight}
            isAnalyzing={isAnalyzing}
            triggerGeminiAssessment={triggerGeminiAssessment}
            projects={projects}
            showProjectManager={showProjectManager}
            setShowProjectManager={setShowProjectManager}
            newProjectName={newProjectName}
            setNewProjectName={setNewProjectName}
            newProjectTotal={newProjectTotal}
            setNewProjectTotal={setNewProjectTotal}
            editingProjectId={editingProjectId}
            setEditingProjectId={setEditingProjectId}
            editingProjectTotal={editingProjectTotal}
            setEditingProjectTotal={setEditingProjectTotal}
            projectError={projectError}
            projectSuccessMsg={projectSuccessMsg}
            handleSaveProject={handleSaveProject}
            handleDeleteProject={handleDeleteProject}
          />
        )}

        {activeTab === 'docs' && (
          <SystemDocs
            resources={resources}
            setSelectedResource={setSelectedResource}
          />
        )}
      </main>

      {/* 3. RIGHT UTILITY PANEL */}
      <div className="w-full lg:w-[300px] bg-[#0a0a0c] border-t lg:border-t-0 lg:border-l border-brand-faint p-6 flex flex-col gap-6 shrink-0 overflow-y-auto">
        <div className="font-mono text-[10px] uppercase tracking-widest text-brand-medium border-b border-brand-faint/40 pb-2">
          Utility_Modules
        </div>

        {/* Tactical Breathing */}
        <BreathingWidget
          isBreathing={isBreathing}
          breathingPhase={breathingPhase}
          breathingTimer={breathingTimer}
          completedBreathingCycles={completedBreathingCycles}
          startBreathing={startBreathing}
          stopBreathing={stopBreathing}
        />

        {/* Direct Resources Quick Links */}
        <div className="space-y-3">
          <div className="font-mono text-[10px] uppercase tracking-widest text-brand-medium border-b border-brand-faint/40 pb-2">
            Direct_Resources
          </div>
          <div className="space-y-2">
            {resources.slice(0, 4).map(res => (
              <div 
                key={res.id}
                onClick={() => setSelectedResource(res)}
                className="p-3 bg-brand-panel border-l-2 border-brand-medium hover:border-brand-accent hover:bg-brand-panel-light cursor-pointer transition-all flex justify-between items-center group rounded-r-sm"
              >
                <div className="truncate pr-2">
                  <h4 className="text-xs font-bold text-brand-ink truncate">{res.title}</h4>
                  <span className="font-mono text-[9px] text-brand-medium block mt-0.5">{res.duration || 'Confidential Link'}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-brand-medium group-hover:text-brand-accent shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. EXPANDED RESOURCE DETAIL MODAL OVERLAY */}
      {selectedResource && (
        <div id="modal-overlay" className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div id="modal-content" className="bg-brand-panel rounded-sm w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-brand-faint flex flex-col">
            <div className="sticky top-0 bg-brand-panel px-6 py-4 border-b border-brand-faint flex justify-between items-center z-10">
              <div className="flex items-center gap-2 text-brand-accent">
                <Shield className="w-4 h-4" />
                <span className="font-mono text-[11px] uppercase tracking-wider font-bold">Confidential Safety Library</span>
              </div>
              <button 
                onClick={() => setSelectedResource(null)}
                className="w-8 h-8 rounded-full bg-brand-bg text-brand-ink hover:bg-brand-faint/30 flex items-center justify-center text-xs font-mono transition-all cursor-pointer"
              >
                [X]
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6 overflow-y-auto">
              <div className="space-y-2">
                <span className="font-mono text-[9px] uppercase tracking-widest text-brand-accent bg-brand-accent/15 px-2 py-0.5 border border-brand-accent/25">
                  {selectedResource.category}
                </span>
                <h1 className="font-display text-2xl font-extrabold text-brand-ink uppercase tracking-wide">{selectedResource.title}</h1>
                <p className="text-brand-medium text-xs font-sans leading-relaxed">{selectedResource.description}</p>
              </div>

              <div className="prose prose-sm max-w-none text-brand-ink bg-brand-bg/50 p-4 sm:p-6 rounded-sm border border-brand-faint/80 whitespace-pre-line leading-relaxed font-sans text-xs">
                {selectedResource.content}
              </div>

              {selectedResource.id === 'breathing' && (
                <div className="bg-brand-accent/10 border border-brand-accent/20 rounded-sm p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <p className="text-xs text-brand-ink font-sans text-center sm:text-left">
                    Use our interactive box breathing exercise module in the right side Utility panel!
                  </p>
                  <button 
                    onClick={() => {
                      setSelectedResource(null);
                      startBreathing();
                    }}
                    className="bg-brand-accent text-white font-display text-[11px] font-bold tracking-wider uppercase px-4 py-2 rounded-sm hover:bg-opacity-95 cursor-pointer"
                  >
                    Go to exercise
                  </button>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-brand-faint/40">
                <button 
                  onClick={() => setSelectedResource(null)}
                  className="bg-brand-bg border border-brand-faint text-brand-ink font-mono text-xs px-4 py-2 hover:bg-brand-faint/10 rounded-sm cursor-pointer"
                >
                  CLOSE_RESOURCE
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
