'use client';

import { useState, useEffect } from 'react';
import { 
  Shield, 
  Clock, 
  Settings, 
  Timer,
  Monitor,
  Smartphone,
  Tablet,
  Laptop,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Play,
  Pause,
  Square,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info,
  Zap,
  Target,
  Calendar,
  TrendingUp,
  Activity,
  Coffee,
  Star,
  ArrowRight
} from 'lucide-react';

interface ScreenTimeData {
  dailyLimit: number; // minutes
  usedToday: number; // minutes
  remaining: number; // minutes
  breaksTaken: number;
  lastReset: string; // ISO date string
}

interface FocusSession {
  id: string;
  duration: number; // minutes
  startTime: string;
  endTime?: string;
  completed: boolean;
}

export default function GuidancePage() {
  // Screen Time Management
  const [screenTimeData, setScreenTimeData] = useState<ScreenTimeData>({
    dailyLimit: 120, // 2 hours default
    usedToday: 0,
    remaining: 120,
    breaksTaken: 0,
    lastReset: new Date().toISOString().split('T')[0]
  });

  // Focus Mode Management
  const [focusModeEnabled, setFocusModeEnabled] = useState(false);
  const [focusTimer, setFocusTimer] = useState(25); // minutes
  const [isFocusActive, setIsFocusActive] = useState(false);
  const [remainingFocusTime, setRemainingFocusTime] = useState(focusTimer * 60); // seconds
  const [focusSessions, setFocusSessions] = useState<FocusSession[]>([]);
  const [currentSession, setCurrentSession] = useState<FocusSession | null>(null);

  // Load data from localStorage on component mount
  useEffect(() => {
    const savedScreenTime = localStorage.getItem('screenTimeData');
    const savedFocusSessions = localStorage.getItem('focusSessions');
    
    if (savedScreenTime) {
      const data = JSON.parse(savedScreenTime);
      // Check if it's a new day and reset if needed
      const today = new Date().toISOString().split('T')[0];
      if (data.lastReset !== today) {
        data.usedToday = 0;
        data.remaining = data.dailyLimit;
        data.breaksTaken = 0;
        data.lastReset = today;
      }
      setScreenTimeData(data);
    }
    
    if (savedFocusSessions) {
      setFocusSessions(JSON.parse(savedFocusSessions));
    }
  }, []);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('screenTimeData', JSON.stringify(screenTimeData));
  }, [screenTimeData]);

  useEffect(() => {
    localStorage.setItem('focusSessions', JSON.stringify(focusSessions));
  }, [focusSessions]);

  // Focus timer countdown
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isFocusActive && remainingFocusTime > 0) {
      interval = setInterval(() => {
        setRemainingFocusTime(prev => {
          if (prev <= 1) {
            handleFocusComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isFocusActive, remainingFocusTime]);

  // Track screen time usage (simplified - in real app, this would track actual usage)
  const updateScreenTime = (minutes: number) => {
    setScreenTimeData(prev => {
      const newUsedToday = Math.min(prev.usedToday + minutes, prev.dailyLimit);
      const newRemaining = Math.max(prev.dailyLimit - newUsedToday, 0);
      
      return {
        ...prev,
        usedToday: newUsedToday,
        remaining: newRemaining
      };
    });
  };

  const handleFocusStart = () => {
    if (screenTimeData.remaining <= 0) {
      alert('Daily screen time limit reached! Please take a break.');
      return;
    }

    const newSession: FocusSession = {
      id: Date.now().toString(),
      duration: focusTimer,
      startTime: new Date().toISOString(),
      completed: false
    };

    setCurrentSession(newSession);
    setIsFocusActive(true);
    setRemainingFocusTime(focusTimer * 60);
    
    // Add to focus sessions
    setFocusSessions(prev => [...prev, newSession]);
  };

  const handleFocusPause = () => {
    setIsFocusActive(false);
  };

  const handleFocusResume = () => {
    setIsFocusActive(true);
  };

  const handleFocusStop = () => {
    setIsFocusActive(false);
    setRemainingFocusTime(focusTimer * 60);
    
    if (currentSession) {
      setFocusSessions(prev => 
        prev.map(session => 
          session.id === currentSession.id 
            ? { ...session, endTime: new Date().toISOString(), completed: false }
            : session
        )
      );
      setCurrentSession(null);
    }
  };

  const handleFocusComplete = () => {
    setIsFocusActive(false);
    
    if (currentSession) {
      setFocusSessions(prev => 
        prev.map(session => 
          session.id === currentSession.id 
            ? { ...session, endTime: new Date().toISOString(), completed: true }
            : session
        )
      );
      setCurrentSession(null);
    }

    // Update screen time
    updateScreenTime(focusTimer);
    
    // Show completion message
    alert('Focus session completed! Great job staying focused!');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatMinutes = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const getProgressPercentage = () => {
    return (screenTimeData.usedToday / screenTimeData.dailyLimit) * 100;
  };

  const getFocusStats = () => {
    const completedSessions = focusSessions.filter(s => s.completed);
    const totalFocusTime = completedSessions.reduce((sum, s) => sum + s.duration, 0);
    const averageSessionLength = completedSessions.length > 0 
      ? Math.round(totalFocusTime / completedSessions.length) 
      : 0;
    
    return {
      totalSessions: completedSessions.length,
      totalFocusTime,
      averageSessionLength
    };
  };

  return (
    <div className="owns-bg min-h-screen bg-[#0B0F1A] pb-32 relative overflow-hidden font-plus-jakarta transition-colors duration-700">
      
      {/* Dynamic Background Effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-5%] left-[-10%] w-[1200px] h-[1200px] bg-indigo-600/10 rounded-full blur-[180px] opacity-70"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[1000px] h-[1000px] bg-purple-600/10 rounded-full blur-[150px] opacity-60"></div>
        <div className="absolute top-[40%] left-[60%] w-[800px] h-[800px] bg-blue-600/5 rounded-full blur-[150px] opacity-50 mix-blend-screen"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 pt-12 space-y-16 animate-in fade-in slide-in-from-bottom-8 duration-1000">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-8 border-b border-white/5 pb-8 relative">
          <div className="absolute top-0 left-0 w-32 h-[1px] bg-gradient-to-r from-blue-500 to-transparent"></div>
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="px-4 py-1.5 bg-indigo-500/20 text-indigo-400 text-[10px] font-black rounded-xl border border-indigo-500/20 uppercase tracking-[0.3em] backdrop-blur-md shadow-[0_0_15px_rgba(99,102,241,0.2)]">
                Student Terminal
              </span>
              <div className="w-1.5 h-1.5 rounded-full bg-slate-700"></div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                 <Shield className="w-3 h-3" /> Secure Access
              </span>
            </div>
            <h1 className="text-5xl lg:text-7xl font-black text-white tracking-tight leading-none mb-4 drop-shadow-2xl">
              Learning <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">Hub</span>
            </h1>
            <p className="text-slate-400 text-xl font-light max-w-2xl leading-relaxed">
              Manage your cognitive load and structure your deep-work sessions for maximum retention.
            </p>
          </div>
          
          <div className="flex items-center gap-3 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-xl">
             <div className="p-3 bg-indigo-500/20 rounded-xl">
                 <Calendar className="w-5 h-5 text-indigo-400" />
             </div>
             <div className="px-3 pr-4">
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-0.5">Current Phase</p>
               <p className="text-sm font-bold text-white leading-none">Module Assessment</p>
             </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
          
          {/* Main Focus Console (Left Area) */}
          <div className="xl:col-span-8 space-y-10">
            
            {/* The Pomodoro Timer Panel */}
            <div className="relative p-1 bg-gradient-to-b from-white/10 to-transparent rounded-[3.5rem] shadow-2xl group overflow-hidden border border-white/5">
                <div className="absolute inset-0 bg-blue-500/5 blur-[100px] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
                <div className="bg-[#0f1423]/90 backdrop-blur-3xl rounded-[3.3rem] border border-white/5 p-12 relative overflow-hidden">
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-16 relative z-10">
                        <div className="flex items-center gap-6">
                            <div className="w-16 h-16 bg-gradient-to-br from-emerald-500/20 to-teal-500/5 rounded-3xl flex items-center justify-center border border-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.15)]">
                            <Target className="w-8 h-8 text-emerald-400" />
                            </div>
                            <div>
                            <h2 className="text-2xl font-black text-white uppercase tracking-tight">Focus Engine</h2>
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-1.5 flex items-center gap-2">
                                {isFocusActive ? (
                                    <><Zap className="w-4 h-4 text-emerald-500 animate-pulse" /> Session Active</>
                                ) : (
                                    <><Lock className="w-4 h-4 text-slate-500" /> Standby Mode</>
                                )}
                            </p>
                            </div>
                        </div>

                        {/* Timer Control Settings */}
                        <div className="flex items-center gap-2 bg-black/40 p-2 rounded-2xl border border-white/5 backdrop-blur-md">
                            {[15, 25, 45, 60].map((mins) => (
                                <button
                                    key={mins}
                                    onClick={() => setFocusTimer(mins)}
                                    disabled={isFocusActive}
                                    className={`px-4 sm:px-5 py-2.5 rounded-xl text-[10px] sm:text-xs font-black uppercase tracking-widest transition-all ${focusTimer === mins ? 'bg-white/10 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'} disabled:opacity-30 disabled:cursor-not-allowed`}
                                >
                                    {mins}m
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Massive Timer Display */}
                    <div className="text-center py-8 relative z-10 flex flex-col items-center">
                        <div className={`text-[6rem] sm:text-[8rem] md:text-[10rem] font-black leading-none tracking-tighter transition-all duration-700 tabular-nums ${isFocusActive ? 'text-transparent bg-clip-text bg-gradient-to-b from-emerald-300 to-teal-600 drop-shadow-[0_0_40px_rgba(52,211,153,0.4)] scale-105' : 'text-slate-700 dark:text-slate-800'}`}>
                            {formatTime(remainingFocusTime)}
                        </div>
                        
                        <div className="flex justify-center mt-12 pb-4">
                            {!isFocusActive ? (
                                remainingFocusTime < focusTimer * 60 ? (
                                    <button
                                        onClick={handleFocusResume}
                                        className="group relative px-10 py-5 bg-blue-600 hover:bg-blue-500 rounded-[2rem] overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(37,99,235,0.4)] active:scale-95 border border-blue-400/30"
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 translate-x-[-150%] group-hover:translate-x-[150%] transition-transform duration-1000"></div>
                                        <span className="relative z-10 flex items-center justify-center gap-4 text-white font-black text-[10px] sm:text-sm uppercase tracking-[0.3em]">
                                        <Play className="w-5 h-5 fill-white" /> Resume Sequence
                                        </span>
                                    </button>
                                ) : (
                                    <button
                                        onClick={handleFocusStart}
                                        disabled={screenTimeData.remaining <= 0}
                                        className="group relative px-10 py-5 bg-emerald-600 hover:bg-emerald-500 rounded-[2rem] overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(16,185,129,0.4)] active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed border border-emerald-400/30"
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 translate-x-[-150%] group-hover:translate-x-[150%] transition-transform duration-1000"></div>
                                        <span className="relative z-10 flex items-center justify-center gap-4 text-white font-black text-[10px] sm:text-sm uppercase tracking-[0.3em]">
                                        <Play className="w-5 h-5 fill-white" /> Initiate Focus
                                        </span>
                                    </button>
                                )
                            ) : (
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
                                <button
                                    onClick={handleFocusPause}
                                    className="group relative px-10 py-5 bg-amber-600 hover:bg-amber-500 rounded-[2rem] overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(217,119,6,0.4)] active:scale-95 border border-amber-400/30 w-full sm:w-auto"
                                >
                                    <span className="relative z-10 flex items-center justify-center gap-4 text-white font-black text-[10px] sm:text-sm uppercase tracking-[0.3em]">
                                    <Pause className="w-5 h-5 fill-white" /> Suspend
                                    </span>
                                </button>
                                <button
                                    onClick={handleFocusStop}
                                    className="p-5 bg-red-500/10 hover:bg-red-500 rounded-[2rem] text-red-500 hover:text-white border border-red-500/20 transition-all hover:scale-110 active:scale-90 hover:shadow-[0_0_30px_rgba(239,68,68,0.5)] flex items-center justify-center gap-3 font-black text-xs uppercase tracking-[0.2em] sm:text-transparent sm:w-auto w-full group"
                                    title="Abort Session"
                                >
                                    <Square className="w-5 h-5 fill-current shrink-0" />
                                    <span className="sm:hidden group-hover:hidden">Abort</span>
                                </button>
                            </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* AI Curated Paths (Visual Placeholder) */}
            <div className="bg-white/[0.02] backdrop-blur-xl border border-white/5 rounded-[3rem] p-10 lg:p-12 shadow-2xl relative overflow-hidden">
                <div className="absolute right-0 top-0 w-64 h-64 bg-purple-600/10 rounded-full blur-[100px] pointer-events-none"></div>
                
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                    <div className="flex items-center gap-5">
                         <div className="w-14 h-14 bg-gradient-to-br from-purple-500/20 to-indigo-500/20 rounded-2xl flex items-center justify-center border border-purple-500/30 shadow-inner">
                            <Monitor className="w-6 h-6 text-purple-400" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white uppercase tracking-tight">AI Curated Paths</h2>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1.5">Recommended Next Steps</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                    <div className="group p-8 bg-black/40 border border-white/10 hover:border-purple-500/40 rounded-3xl transition-all cursor-pointer hover:shadow-[0_20px_40px_-15px_rgba(168,85,247,0.15)] flex flex-col">
                        <div className="flex items-center justify-between mb-6">
                             <span className="px-3 py-1 bg-purple-500/20 text-purple-300 text-[9px] font-black rounded-lg border border-purple-500/20 uppercase tracking-[0.2em]">Next Sequence</span>
                             <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" />
                        </div>
                        <h3 className="text-lg font-bold text-white mb-2">Advance to Logic Control</h3>
                        <p className="text-slate-500 text-sm leading-relaxed flex-1">Your recent performance indicates readiness for nested loop algorithms. Initialize module now.</p>
                        <div className="mt-8 h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 w-[65%] shadow-[0_0_10px_rgba(168,85,247,0.8)]"></div>
                        </div>
                    </div>
                    
                    <div className="group p-8 bg-black/40 border border-white/10 hover:border-blue-500/40 rounded-3xl transition-all cursor-pointer hover:shadow-[0_20px_40px_-15px_rgba(59,130,246,0.15)] flex flex-col">
                        <div className="flex items-center justify-between mb-6">
                             <span className="px-3 py-1 bg-blue-500/20 text-blue-300 text-[9px] font-black rounded-lg border border-blue-500/20 uppercase tracking-[0.2em]">Skill Challenge</span>
                             <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                        </div>
                        <h3 className="text-lg font-bold text-white mb-2">Syntax Debugging Trial</h3>
                        <p className="text-slate-500 text-sm leading-relaxed flex-1">Complete a timed debugging exercise to reinforce error identification protocols.</p>
                        <div className="mt-8 flex items-center gap-2">
                             <Star className="w-4 h-4 text-yellow-500 fill-yellow-500/20" />
                             <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">+250 XP Reward</span>
                        </div>
                    </div>
                </div>
            </div>

          </div>

          {/* Sidebar Stats Area (Right Area) */}
          <div className="xl:col-span-4 space-y-10">
            
            {/* Screen Time Tracker */}
            <div className="bg-white/[0.02] backdrop-blur-xl border border-white/5 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden group">
                 <div className="absolute top-0 right-0 w-40 h-40 bg-blue-600/10 rounded-full blur-[80px] pointer-events-none"></div>
                 
                 <div className="flex items-center gap-5 mb-10 relative z-10">
                    <div className="w-14 h-14 bg-blue-500/10 rounded-2xl flex items-center justify-center border border-blue-500/20 shadow-inner">
                        <Clock className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-white uppercase tracking-tight">System Status</h2>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1.5">Daily Exposure Limit</p>
                    </div>
                </div>

                <div className="relative z-10 mb-10">
                    <div className="flex items-end justify-between mb-4">
                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                            <Activity className="w-3 h-3 text-blue-500" /> Current Load
                        </div>
                        <span className="text-2xl font-black text-white">{Math.round(getProgressPercentage())}%</span>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-4 overflow-hidden shadow-inner border border-white/5">
                        <div 
                        className={`h-full rounded-full transition-all duration-1000 shadow-[0_0_15px_rgba(current-color,0.5)] ${
                            getProgressPercentage() > 80 ? 'bg-red-500 text-red-500' : 
                            getProgressPercentage() > 60 ? 'bg-amber-500 text-amber-500' : 'bg-gradient-to-r from-blue-500 to-indigo-400 text-blue-500'
                        }`}
                        style={{ width: `${Math.min(getProgressPercentage(), 100)}%` }}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 relative z-10">
                    <div className="p-5 bg-black/40 rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center hover:bg-white/5 transition-colors">
                        <span className="text-2xl font-black text-blue-400 drop-shadow-lg mb-2">{formatMinutes(screenTimeData.usedToday).replace('m', '').replace('h ', ':')}</span>
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Utilized</span>
                    </div>
                    <div className="p-5 bg-black/40 rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center hover:bg-white/5 transition-colors">
                        <span className="text-2xl font-black text-emerald-400 drop-shadow-lg mb-2">{formatMinutes(screenTimeData.remaining).replace('m', '').replace('h ', ':')}</span>
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Remaining</span>
                    </div>
                    <div className="col-span-2 p-5 bg-black/40 rounded-2xl border border-white/5 flex items-center justify-between hover:bg-white/5 transition-colors">
                         <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                             <Coffee className="w-4 h-4 text-amber-500" /> Recovery Cycles
                         </span>
                         <span className="text-xl font-black text-amber-400">{screenTimeData.breaksTaken}</span>
                    </div>
                </div>
            </div>

            {/* Session Analytics */}
            <div className="bg-white/[0.02] backdrop-blur-xl border border-white/5 rounded-[3rem] p-10 shadow-2xl relative">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3">
                         <TrendingUp className="w-4 h-4 text-pink-500" /> Analytics Log
                    </h3>
                </div>

                <div className="space-y-6">
                     <div className="flex items-center justify-between p-5 bg-gradient-to-r from-white/5 to-transparent rounded-2xl border-l-[3px] border-emerald-500 shadow-sm border-t border-r border-b border-t-white/5 border-r-white/5 border-b-white/5">
                         <div>
                             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Focus Yield</p>
                             <p className="text-xl font-bold text-white">{formatMinutes(getFocusStats().totalFocusTime)}</p>
                         </div>
                         <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                             <Zap className="w-5 h-5 text-emerald-400" />
                         </div>
                     </div>
                     
                     <div className="flex items-center justify-between p-5 bg-gradient-to-r from-white/5 to-transparent rounded-2xl border-l-[3px] border-indigo-500 shadow-sm border-t border-r border-b border-t-white/5 border-r-white/5 border-b-white/5">
                         <div>
                             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Avg Sequence</p>
                             <p className="text-xl font-bold text-white">{getFocusStats().averageSessionLength}m</p>
                         </div>
                         <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center">
                             <Timer className="w-5 h-5 text-indigo-400" />
                         </div>
                     </div>
                </div>

                 {/* Recent Sessions Mini-log */}
                 {focusSessions.length > 0 && (
                    <div className="mt-8 pt-8 border-t border-white/5">
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] mb-6">Recent Deployments</p>
                        <div className="space-y-3 max-h-[150px] overflow-y-auto pr-2 custom-scrollbar">
                            {focusSessions.slice(-4).reverse().map((session) => (
                            <div key={session.id} className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    {session.completed ? (
                                        <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
                                    ) : (
                                        <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]"></div>
                                    )}
                                    <div className="font-medium text-slate-300 text-xs uppercase tracking-wider">
                                        {session.duration} MIN SEQUENCE
                                    </div>
                                </div>
                                <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest">
                                {new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
