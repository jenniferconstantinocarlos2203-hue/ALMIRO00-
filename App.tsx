import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Wind, Shield, Activity, Lock, Play, Book, 
  Menu, X, CheckCircle, AlertTriangle, 
  ChevronRight, Calendar, User, Settings,
  LogOut, Award, TrendingUp, Heart, Gamepad2,
  Zap, Brain, Target, RefreshCw, Bell, BellRing,
  Camera, Mail, MapPin, Hash, Edit2, Volume2, VolumeX, LogIn
} from 'lucide-react';
import { 
  PROTOCOL_DAYS, CITIES, AGES, 
  SMOKING_YEARS, CIGS_PER_DAY, 
  KNOWLEDGE_ARTICLES, TESTIMONIALS 
} from './constants';
import { AppScreen, UserProfile, DayPlan } from './types';

// --- Sound Engine ---

let noiseBuffer: AudioBuffer | null = null;

const createNoiseBuffer = (ctx: AudioContext) => {
  const bufferSize = ctx.sampleRate * 2; // 2 seconds
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
};

const playSound = (type: 'tap' | 'success' | 'error' | 'flip' | 'match' | 'emergency' | 'win') => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    
    const ctx = new AudioContext();
    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.connect(ctx.destination);

    // Initialize noise buffer if needed
    if (!noiseBuffer) {
        noiseBuffer = createNoiseBuffer(ctx);
    }

    switch (type) {
      case 'tap': {
        // Crisp UI click: High frequency sine with extremely fast decay
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(masterGain);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.05);
        
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        
        osc.start(now);
        osc.stop(now + 0.05);
        break;
      }

      case 'flip': {
        // Whoosh effect using filtered noise
        if (!noiseBuffer) break;
        const source = ctx.createBufferSource();
        source.buffer = noiseBuffer;
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        source.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(200, now);
        filter.frequency.linearRampToValueAtTime(800, now + 0.1);
        
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.15);

        source.start(now);
        source.stop(now + 0.15);
        break;
      }

      case 'success': {
        // Pleasant chord (C Maj 7)
        const freqs = [523.25, 659.25, 783.99, 987.77]; // C5, E5, G5, B5
        freqs.forEach((f, i) => {
           const osc = ctx.createOscillator();
           const gain = ctx.createGain();
           osc.connect(gain);
           gain.connect(masterGain);
           
           osc.type = 'sine';
           osc.frequency.setValueAtTime(f, now);
           
           // Stagger start slightly for arpeggio effect
           const start = now + (i * 0.04);
           const end = start + 0.4;
           
           gain.gain.setValueAtTime(0, start);
           gain.gain.linearRampToValueAtTime(0.1, start + 0.05);
           gain.gain.exponentialRampToValueAtTime(0.001, end);
           
           osc.start(start);
           osc.stop(end);
        });
        break;
      }

      case 'match': {
        // High ping pair
        [880, 1760].forEach((f, i) => {
             const osc = ctx.createOscillator();
             const gain = ctx.createGain();
             osc.connect(gain);
             gain.connect(masterGain);
             
             osc.type = 'triangle';
             osc.frequency.setValueAtTime(f, now);
             
             const start = now + (i * 0.1);
             
             gain.gain.setValueAtTime(0, start);
             gain.gain.linearRampToValueAtTime(0.08, start + 0.05);
             gain.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
             
             osc.start(start);
             osc.stop(start + 0.3);
        });
        break;
      }

      case 'win': {
        // Victory fanfare
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C E G C
        notes.forEach((f, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const filter = ctx.createBiquadFilter();

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(masterGain);
            
            osc.type = 'square';
            osc.frequency.setValueAtTime(f, now);

            // Filter for 8-bit style but softer
            filter.type = 'lowpass';
            filter.frequency.value = 2000;
            
            const start = now + (i * 0.1);
            const duration = 0.5;
            
            gain.gain.setValueAtTime(0, start);
            gain.gain.linearRampToValueAtTime(0.1, start + 0.05);
            gain.gain.linearRampToValueAtTime(0.001, start + duration);
            
            osc.start(start);
            osc.stop(start + duration + 0.1);
        });
        break;
      }

      case 'error': {
        // Low dull thud
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(masterGain);
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.linearRampToValueAtTime(50, now + 0.2);
        
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        
        osc.start(now);
        osc.stop(now + 0.2);
        break;
      }

      case 'emergency': {
        // Alarm
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(masterGain);
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.linearRampToValueAtTime(400, now + 0.3);
        
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.3);
        
        osc.start(now);
        osc.stop(now + 0.3);
        
        // Second pulse
        setTimeout(() => {
           const ctx2 = new AudioContext();
           const osc2 = ctx2.createOscillator();
           const gain2 = ctx2.createGain();
           osc2.connect(gain2);
           gain2.connect(ctx2.destination);
           
           osc2.type = 'sawtooth';
           osc2.frequency.setValueAtTime(800, ctx2.currentTime);
           osc2.frequency.linearRampToValueAtTime(400, ctx2.currentTime + 0.3);
           
           gain2.gain.setValueAtTime(0.1, ctx2.currentTime);
           gain2.gain.linearRampToValueAtTime(0.001, ctx2.currentTime + 0.3);
           
           osc2.start(ctx2.currentTime);
           osc2.stop(ctx2.currentTime + 0.3);
        }, 350);

        break;
      }
    }
  } catch (e) {
    console.error("Audio play failed", e);
  }
};

// --- Components ---

const Button = ({ children, onClick, variant = 'primary', className = '', full = false, disabled = false }: any) => {
  const base = "font-semibold rounded-lg transition-all duration-300 flex items-center justify-center gap-2";
  const variants = {
    primary: "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 hover:scale-[1.02]",
    secondary: "bg-navy-800 text-cyan-400 border border-navy-700 hover:border-cyan-500/50",
    danger: "bg-gradient-to-r from-red-600 to-red-800 text-white shadow-lg shadow-red-900/40 hover:scale-[1.02] animate-pulse",
    outline: "border border-slate-600 text-slate-300 hover:border-white hover:text-white"
  };
  const width = full ? "w-full py-3.5 text-lg" : "px-6 py-2.5";
  
  const handleClick = (e: any) => {
    if (!disabled) {
      playSound(variant === 'danger' ? 'error' : 'tap');
      if (onClick) onClick(e);
    }
  };

  return (
    <button 
      onClick={handleClick} 
      disabled={disabled}
      className={`${base} ${variants[variant as keyof typeof variants]} ${width} ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {children}
    </button>
  );
};

const Card = ({ children, className = '', onClick }: any) => {
  const handleClick = (e: any) => {
    if (onClick) {
      playSound('tap');
      onClick(e);
    }
  };

  return (
    <div 
      onClick={handleClick}
      className={`bg-navy-900/50 border border-white/5 backdrop-blur-sm rounded-xl p-5 ${className} ${onClick ? 'cursor-pointer hover:bg-navy-800/50 transition-colors' : ''}`}
    >
      {children}
    </div>
  );
};

const Input = ({ label, type = "text", value, onChange, options = [] }: any) => (
  <div className="mb-4">
    <label className="block text-slate-400 text-sm font-medium mb-2">{label}</label>
    {options.length > 0 ? (
      <select 
        value={value} 
        onChange={e => onChange(e.target.value)}
        className="w-full bg-navy-950 border border-slate-700 rounded-lg p-3 text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all"
      >
        <option value="">Select...</option>
        {options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    ) : (
      <input 
        type={type} 
        value={value} 
        onChange={e => onChange(e.target.value)}
        className="w-full bg-navy-950 border border-slate-700 rounded-lg p-3 text-white focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all"
      />
    )}
  </div>
);

// --- Sub-components for Games ---

const MemoryGame = ({ onBack }: { onBack: () => void }) => {
  const [cards, setCards] = useState<any[]>([]);
  const [turns, setTurns] = useState(0);
  const [choiceOne, setChoiceOne] = useState<any>(null);
  const [choiceTwo, setChoiceTwo] = useState<any>(null);
  const [disabled, setDisabled] = useState(false);

  const cardIcons = [
    { src: Wind, color: 'text-cyan-400' },
    { src: Shield, color: 'text-red-400' },
    { src: Activity, color: 'text-green-400' },
    { src: Zap, color: 'text-yellow-400' },
    { src: Brain, color: 'text-purple-400' },
    { src: Heart, color: 'text-pink-400' },
  ];

  const shuffleCards = () => {
    const shuffledCards = [...cardIcons, ...cardIcons]
      .sort(() => Math.random() - 0.5)
      .map((card) => ({ ...card, id: Math.random(), matched: false }));

    setChoiceOne(null);
    setChoiceTwo(null);
    setCards(shuffledCards);
    setTurns(0);
  };

  const handleChoice = (card: any) => {
    playSound('flip');
    choiceOne ? setChoiceTwo(card) : setChoiceOne(card);
  };

  useEffect(() => {
    shuffleCards();
  }, []);

  useEffect(() => {
    if (choiceOne && choiceTwo) {
      setDisabled(true);
      if (choiceOne.src === choiceTwo.src) {
        playSound('match');
        setCards(prevCards => {
          return prevCards.map(card => {
            if (card.src === choiceOne.src) {
              return { ...card, matched: true };
            }
            return card;
          });
        });
        resetTurn();
      } else {
        setTimeout(() => resetTurn(), 1000);
      }
    }
  }, [choiceOne, choiceTwo]);

  const resetTurn = () => {
    setChoiceOne(null);
    setChoiceTwo(null);
    setTurns(prevTurns => prevTurns + 1);
    setDisabled(false);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="p-2 bg-navy-800 rounded-full text-slate-400">
           <X size={20} />
        </button>
        <div className="flex items-center gap-2">
           <h3 className="text-xl font-bold text-white">Neural Match</h3>
        </div>
        <button onClick={() => { playSound('tap'); shuffleCards(); }} className="p-2 bg-navy-800 rounded-full text-cyan-400">
           <RefreshCw size={20} />
        </button>
      </div>

      <div className="grid grid-cols-4 gap-3 mb-6">
        {cards.map(card => (
          <div 
            key={card.id} 
            className="aspect-square relative cursor-pointer"
            onClick={() => !disabled && !card.matched && card !== choiceOne && card !== choiceTwo && handleChoice(card)}
          >
             <div className={`w-full h-full rounded-lg flex items-center justify-center transition-all duration-300 transform ${card.matched || card === choiceOne || card === choiceTwo ? 'bg-navy-800 rotate-0 border border-cyan-500/50' : 'bg-navy-700 rotate-180 border border-slate-700'}`}>
                {(card.matched || card === choiceOne || card === choiceTwo) ? (
                   <card.src className={card.color} size={28} />
                ) : (
                   <div className="w-2 h-2 rounded-full bg-slate-600"></div>
                )}
             </div>
          </div>
        ))}
      </div>
      
      <div className="bg-navy-900 p-4 rounded-xl text-center">
        <p className="text-slate-400 text-sm">Turns: <span className="text-white font-bold">{turns}</span></p>
        <p className="text-xs text-slate-500 mt-2">Focus on the pattern. Ignore the craving.</p>
      </div>
    </div>
  );
};

const ReflexGame = ({ onBack }: { onBack: () => void }) => {
  const [gameState, setGameState] = useState<'waiting' | 'ready' | 'now' | 'finished'>('waiting');
  const [startTime, setStartTime] = useState(0);
  const [reactionTime, setReactionTime] = useState(0);
  const [message, setMessage] = useState("Tap 'Start' to begin protocol.");

  const startTest = () => {
    playSound('tap');
    setGameState('ready');
    setMessage("Wait for green...");
    setReactionTime(0);
    
    const randomDelay = Math.floor(Math.random() * 3000) + 2000;
    setTimeout(() => {
      setGameState(prev => {
        if (prev === 'ready') {
            playSound('tap'); // Sound clue
            setStartTime(Date.now());
            setMessage("TAP NOW!");
            return 'now';
        }
        return prev;
      });
    }, randomDelay);
  };

  const handleClick = () => {
    if (gameState === 'ready') {
      playSound('error');
      setGameState('waiting');
      setMessage("Too early! Protocol failed. Try again.");
    } else if (gameState === 'now') {
      playSound('win');
      const endTime = Date.now();
      setReactionTime(endTime - startTime);
      setGameState('finished');
      setMessage("Excellent reflexes.");
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={onBack} className="p-2 bg-navy-800 rounded-full text-slate-400">
           <X size={20} />
        </button>
        <h3 className="text-xl font-bold text-white">Reflex Focus</h3>
      </div>

      <div 
        onClick={gameState === 'waiting' || gameState === 'finished' ? undefined : handleClick}
        className={`flex-1 rounded-2xl flex flex-col items-center justify-center p-6 text-center transition-all cursor-pointer select-none
          ${gameState === 'waiting' || gameState === 'finished' ? 'bg-navy-800' : ''}
          ${gameState === 'ready' ? 'bg-red-900 animate-pulse' : ''}
          ${gameState === 'now' ? 'bg-green-600' : ''}
        `}
      >
        {gameState === 'finished' && (
           <div className="mb-6">
             <span className="text-6xl font-bold text-white">{reactionTime}</span>
             <span className="text-xl text-slate-300 ml-2">ms</span>
           </div>
        )}

        <h2 className="text-2xl font-bold text-white mb-2">{message}</h2>
        
        {gameState === 'now' && <Target size={60} className="text-white animate-ping mt-4" />}
        
        {(gameState === 'waiting' || gameState === 'finished') && (
           <Button onClick={startTest} className="mt-8">
             {gameState === 'finished' ? 'Retry Protocol' : 'Start Protocol'}
           </Button>
        )}
      </div>
    </div>
  );
};


// --- Main App Component ---

export default function App() {
  const [screen, setScreen] = useState<AppScreen>(AppScreen.WELCOME);
  
  // Persistence Keys: 
  // 'bf21_accounts': Array of all registered users
  // 'bf21_session': The current logged-in user object
  // 'bf21_days': Progress for current user (this demo keeps it simple by mapping to current user)

  const [user, setUser] = useState<UserProfile | null>(() => {
    const savedSession = localStorage.getItem('bf21_session');
    return savedSession ? JSON.parse(savedSession) : null;
  });
  
  const [completedDays, setCompletedDays] = useState<number[]>(() => {
    // Ideally this should be keyed by user ID/email, but for simplicity we load global or 
    // we would load from the user object itself if we structured it that way.
    // For this implementation, we will try to load a specific key for the user if they exist.
    if (user) {
        const userProgress = localStorage.getItem(`bf21_progress_${user.email}`);
        return userProgress ? JSON.parse(userProgress) : [];
    }
    return [];
  });
  
  const [currentDay, setCurrentDay] = useState(1);
  
  // Calculate current day based on start date if user exists
  useEffect(() => {
    if (user && user.startDate) {
      const start = new Date(user.startDate);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
      // Ensure we don't go beyond 21 days for the loop, but keep track
      setCurrentDay(diffDays > 21 ? 21 : (diffDays < 1 ? 1 : diffDays));
    }
  }, [user]);

  // Save Session whenever user changes
  useEffect(() => {
    if (user) {
      localStorage.setItem('bf21_session', JSON.stringify(user));
      // Also update the main 'database' of accounts to keep profile photo/details in sync
      const accounts = JSON.parse(localStorage.getItem('bf21_accounts') || '[]');
      const updatedAccounts = accounts.map((acc: UserProfile) => acc.email === user.email ? user : acc);
      localStorage.setItem('bf21_accounts', JSON.stringify(updatedAccounts));
    } else {
      localStorage.removeItem('bf21_session');
    }
  }, [user]);

  // Save Progress whenever it changes, keyed by user email
  useEffect(() => {
    if (user) {
        localStorage.setItem(`bf21_progress_${user.email}`, JSON.stringify(completedDays));
    }
  }, [completedDays, user]);

  // Auto-login check on mount
  useEffect(() => {
    if (user && screen === AppScreen.WELCOME) {
      setScreen(AppScreen.DASHBOARD);
    }
  }, [user]); 

  // Registration State
  const [regForm, setRegForm] = useState({
    name: '', email: '', password: '', confirm: '', 
    age: '', city: '', smokingYears: '', cigs: '', agreed: false
  });
  const [loginForm, setLoginForm] = useState({
    email: '', password: ''
  });
  const [setupForm, setSetupForm] = useState({
    reason: '', trigger: '', reminder: '08:00'
  });

  // Games State
  const [activeGame, setActiveGame] = useState<'memory' | 'reflex' | null>(null);

  // Notification State
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  // Emergency Mode State
  const [emergencyTimer, setEmergencyTimer] = useState(60);
  const [emergencyActive, setEmergencyActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Derived State
  const progressPercent = Math.round((completedDays.length / 21) * 100);
  
  // Handlers
  const handleGoToLogin = () => {
    setScreen(AppScreen.LOGIN);
  };

  const handleLoginSubmit = () => {
    if (!loginForm.email || !loginForm.password) {
        playSound('error');
        alert("Please enter both email and password.");
        return;
    }

    const accounts = JSON.parse(localStorage.getItem('bf21_accounts') || '[]');
    const foundUser = accounts.find((acc: UserProfile) => 
        acc.email.toLowerCase() === loginForm.email.toLowerCase() && 
        acc.password === loginForm.password
    );

    if (foundUser) {
        playSound('success');
        setUser(foundUser);
        // Load their specific progress
        const userProgress = localStorage.getItem(`bf21_progress_${foundUser.email}`);
        setCompletedDays(userProgress ? JSON.parse(userProgress) : []);
        setScreen(AppScreen.DASHBOARD);
    } else {
        playSound('error');
        alert("Invalid credentials. Please try again or create an account.");
    }
  };

  const handleRegister = () => {
    if (!regForm.agreed) return alert("You must accept the terms to proceed.");
    if (!regForm.name || !regForm.email || !regForm.password) return alert("Please fill in all required fields.");
    if (regForm.password !== regForm.confirm) return alert("Passwords do not match.");
    
    // Check if user exists
    const accounts = JSON.parse(localStorage.getItem('bf21_accounts') || '[]');
    if (accounts.some((acc: UserProfile) => acc.email.toLowerCase() === regForm.email.toLowerCase())) {
        playSound('error');
        alert("An account with this email already exists. Please login.");
        return;
    }

    setScreen(AppScreen.VERIFY);
  };

  const handleVerify = () => {
    setScreen(AppScreen.SETUP);
  };

  const handleSetupComplete = () => {
    const newUser = {
      ...regForm,
      quitReason: setupForm.reason,
      cravingTrigger: setupForm.trigger,
      reminderTime: setupForm.reminder,
      cigarettesPerDay: regForm.cigs,
      startDate: new Date().toISOString()
    } as UserProfile;
    
    // Save to accounts "database"
    const accounts = JSON.parse(localStorage.getItem('bf21_accounts') || '[]');
    accounts.push(newUser);
    localStorage.setItem('bf21_accounts', JSON.stringify(accounts));

    playSound('success');
    setUser(newUser);
    setCompletedDays([]); // Reset progress for new user
    setScreen(AppScreen.DASHBOARD);
  };

  const handleLogout = () => {
    if(window.confirm("Are you sure you want to log out? Your data will be saved.")) {
       playSound('tap');
       setUser(null); // This triggers the useEffect to remove 'bf21_session'
       setScreen(AppScreen.WELCOME);
       setLoginForm({email: '', password: ''}); // Clear login form
    }
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 2000000) { // 2MB limit
        alert("Image is too large. Please choose an image under 2MB.");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        if (user && typeof reader.result === 'string') {
          playSound('success');
          setUser({ ...user, photo: reader.result });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const startEmergency = () => {
    playSound('emergency');
    setScreen(AppScreen.EMERGENCY);
    setEmergencyActive(true);
    setEmergencyTimer(60);
  };

  const handleDownload = (title: string) => {
    playSound('success');
    const textContent = `
================================================================
${title}
================================================================

Thank you for downloading this premium resource from Breathe Free 21™.

[PREMIUM CONTENT PLACEHOLDER]

This file represents the downloaded ebook. In the full production version,
this would be a complete PDF document containing the guide.

Keep pushing forward.
    `;
    
    const element = document.createElement("a");
    const file = new Blob([textContent], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`;
    document.body.appendChild(element); // Required for this to work in FireFox
    element.click();
    document.body.removeChild(element);
  };

  const handleEnableNotifications = async () => {
    playSound('tap');
    if (!("Notification" in window)) {
      alert("This browser does not support desktop notifications");
    } else if (Notification.permission === "granted") {
      setNotificationsEnabled(true);
      new Notification("Breathe Free 21™", { body: "Daily motivational notifications are active." });
    } else if (Notification.permission !== "denied") {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        setNotificationsEnabled(true);
        new Notification("Breathe Free 21™", { body: "Welcome to daily strength." });
      }
    }
  };

  useEffect(() => {
    let interval: any;
    if (emergencyActive && emergencyTimer > 0) {
      interval = setInterval(() => setEmergencyTimer(t => t - 1), 1000);
    } else if (emergencyTimer === 0) {
      setEmergencyActive(false);
      playSound('success');
    }
    return () => clearInterval(interval);
  }, [emergencyActive, emergencyTimer]);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "granted") {
      setNotificationsEnabled(true);
    }
  }, []);

  const toggleDayComplete = (day: number) => {
    if (completedDays.includes(day)) {
      setCompletedDays(prev => prev.filter(d => d !== day));
    } else {
      playSound('success'); // Play success sound
      setCompletedDays(prev => [...prev, day]);
      // Auto-advance current day if we complete the current one
      if (day === currentDay && day < 21) {
        // Optional: you might want to force the user to stay on current day until tomorrow
        // But for this demo, we let them advance.
        setCurrentDay(day + 1);
      }
    }
  };

  // --- Screens ---

  const renderWelcome = () => (
    <div className="h-screen flex flex-col justify-center items-center px-6 text-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-navy-800 via-navy-950 to-navy-950">
      <div className="w-20 h-20 bg-cyan-500/10 rounded-full flex items-center justify-center mb-6 animate-pulse">
        <Wind size={40} className="text-cyan-400" />
      </div>
      <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">Breathe Free 21™</h1>
      <p className="text-slate-400 mb-12 text-lg">Secure Protocol Access</p>
      
      <div className="w-full max-w-sm space-y-4">
        <Button full onClick={() => { playSound('tap'); setScreen(AppScreen.REGISTER); }}>Create New Account</Button>
        <Button variant="outline" full onClick={handleGoToLogin}>Login</Button>
      </div>
      
      <div className="mt-12 flex items-center gap-2 text-xs text-slate-500">
        <Shield size={12} />
        <span>Medical-grade Encryption</span>
      </div>
    </div>
  );

  const renderLogin = () => (
    <div className="h-screen flex flex-col justify-center px-6 max-w-md mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => { playSound('tap'); setScreen(AppScreen.WELCOME); }} className="p-2 bg-navy-800 rounded-full text-slate-400">
          <X size={20} />
        </button>
        <h2 className="text-2xl font-bold text-white">Access Protocol</h2>
      </div>
      
      <div className="space-y-4">
        <Input 
            label="Email" 
            type="email" 
            value={loginForm.email} 
            onChange={(v: string) => setLoginForm({...loginForm, email: v})} 
        />
        <Input 
            label="Password" 
            type="password" 
            value={loginForm.password} 
            onChange={(v: string) => setLoginForm({...loginForm, password: v})} 
        />
        
        <Button full onClick={handleLoginSubmit} className="mt-4">
            <LogIn size={20} />
            Secure Login
        </Button>
      </div>
      
      <p className="text-center text-slate-500 text-xs mt-8">
        Forgot password? Contact Dr. Carlo support.
      </p>
    </div>
  );

  const renderRegister = () => (
    <div className="min-h-screen pt-12 pb-6 px-6 max-w-md mx-auto">
      <h2 className="text-2xl font-bold text-white mb-6">Create Account</h2>
      <div className="space-y-4">
        <Input label="Full Name" value={regForm.name} onChange={(v: string) => setRegForm({...regForm, name: v})} />
        <Input label="Email" type="email" value={regForm.email} onChange={(v: string) => setRegForm({...regForm, email: v})} />
        <Input label="Password" type="password" value={regForm.password} onChange={(v: string) => setRegForm({...regForm, password: v})} />
        <Input label="Confirm Password" type="password" value={regForm.confirm} onChange={(v: string) => setRegForm({...regForm, confirm: v})} />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Age" options={AGES} value={regForm.age} onChange={(v: string) => setRegForm({...regForm, age: v})} />
          <Input label="City" options={CITIES} value={regForm.city} onChange={(v: string) => setRegForm({...regForm, city: v})} />
        </div>
        <Input label="Smoking History" options={SMOKING_YEARS} value={regForm.smokingYears} onChange={(v: string) => setRegForm({...regForm, smokingYears: v})} />
        <Input label="Cigs Per Day" options={CIGS_PER_DAY} value={regForm.cigs} onChange={(v: string) => setRegForm({...regForm, cigs: v})} />
        
        <div className="flex items-center gap-3 py-4">
          <input 
            type="checkbox" 
            className="w-5 h-5 accent-cyan-500"
            checked={regForm.agreed} 
            onChange={e => { playSound('tap'); setRegForm({...regForm, agreed: e.target.checked}); }} 
          />
          <span className="text-sm text-slate-400">I agree to Protocol Terms & Privacy Policy</span>
        </div>

        <Button full onClick={handleRegister}>Create Account & Start</Button>
        <button onClick={() => { playSound('tap'); setScreen(AppScreen.WELCOME); }} className="w-full text-center text-slate-500 py-4 text-sm">Back</button>
      </div>
    </div>
  );

  const renderVerify = () => (
    <div className="h-screen flex flex-col justify-center px-6 max-w-md mx-auto text-center">
      <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
        <Lock size={32} className="text-green-400" />
      </div>
      <h2 className="text-2xl font-bold text-white mb-2">Check Your Email</h2>
      <p className="text-slate-400 mb-8">We sent a 6-digit secure code to your email.</p>
      
      <Input label="Verification Code" value="123456" onChange={() => {}} />
      <Button full onClick={handleVerify} className="mt-4">Verify & Continue</Button>
    </div>
  );

  const renderSetup = () => (
    <div className="min-h-screen pt-12 px-6 max-w-md mx-auto">
      <h2 className="text-2xl font-bold text-white mb-2">Personalize Protocol</h2>
      <p className="text-slate-400 mb-8">Dr. Carlo needs this data to tailor your recovery.</p>
      
      <div className="space-y-6">
        <div>
          <label className="text-white font-medium block mb-3">Why do you want to quit?</label>
          <div className="grid grid-cols-2 gap-3">
            {['Health', 'Family', 'Money', 'Fitness', 'Sex Life', 'Mental'].map(opt => (
              <button 
                key={opt}
                onClick={() => { playSound('tap'); setSetupForm({...setupForm, reason: opt}); }}
                className={`p-3 rounded-lg border text-sm text-left transition-all ${setupForm.reason === opt ? 'bg-cyan-900/30 border-cyan-500 text-cyan-400' : 'border-slate-700 text-slate-400'}`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-white font-medium block mb-3">When do cravings hit hardest?</label>
          <div className="flex flex-wrap gap-2">
            {['Morning', 'After Meals', 'Work Stress', 'Night', 'Drinking'].map(opt => (
              <button 
                key={opt}
                onClick={() => { playSound('tap'); setSetupForm({...setupForm, trigger: opt}); }}
                className={`px-4 py-2 rounded-full border text-sm transition-all ${setupForm.trigger === opt ? 'bg-cyan-900/30 border-cyan-500 text-cyan-400' : 'border-slate-700 text-slate-400'}`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <Input label="Daily Protocol Reminder Time" type="time" value={setupForm.reminder} onChange={(v: string) => setSetupForm({...setupForm, reminder: v})} />
        
        <Button full onClick={handleSetupComplete} className="mt-8">Activate My 21-Day Protocol</Button>
      </div>
    </div>
  );

  const renderDashboard = () => (
    <div className="pb-24">
      {/* Header */}
      <div className="bg-navy-900 p-6 pt-12 pb-8 rounded-b-3xl shadow-2xl shadow-navy-950">
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-3">
            <div onClick={() => { playSound('tap'); setScreen(AppScreen.PROFILE); }} className="w-12 h-12 rounded-full overflow-hidden border-2 border-cyan-500/50 cursor-pointer">
              {user?.photo ? (
                <img src={user.photo} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-navy-800 flex items-center justify-center">
                   <User size={20} className="text-slate-400" />
                </div>
              )}
            </div>
            <div>
              <h1 className="text-sm text-slate-400">Welcome, {user?.name.split(' ')[0]}</h1>
              <p className="text-xl font-bold text-white">Day {currentDay} of 21</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="bg-green-500/10 px-3 py-1 rounded-full border border-green-500/20">
              <span className="text-green-400 text-xs font-bold tracking-wide">ACTIVE</span>
            </div>
            {!notificationsEnabled && (
              <button onClick={handleEnableNotifications} className="flex items-center gap-1 text-[10px] text-cyan-400 bg-navy-800 px-2 py-1 rounded-lg border border-cyan-500/30 animate-pulse">
                <Bell size={10} />
                ENABLE ALERTS
              </button>
            )}
          </div>
        </div>
        
        {/* Expanded Progress Timeline */}
        <div className="mb-6">
          <div className="flex justify-between text-xs text-slate-400 mb-2">
            <span>Protocol Timeline</span>
            <span>{Math.round((completedDays.length / 21) * 100)}% Complete</span>
          </div>
          
          <div className="flex overflow-x-auto pb-4 gap-2 no-scrollbar snap-x">
             {PROTOCOL_DAYS.map((day) => {
               const isCompleted = completedDays.includes(day.day);
               const isCurrent = day.day === currentDay;
               const isLocked = day.day > currentDay;

               return (
                 <div 
                    key={day.day} 
                    className={`
                      flex-shrink-0 w-12 h-16 rounded-lg flex flex-col items-center justify-center border snap-center transition-all
                      ${isCompleted ? 'bg-green-600 border-green-500' : ''}
                      ${isCurrent ? 'bg-cyan-600 border-cyan-400 ring-2 ring-cyan-500/30 scale-105' : ''}
                      ${isLocked ? 'bg-navy-800 border-navy-700 opacity-50' : ''}
                    `}
                 >
                    <span className={`text-[10px] font-bold ${isCompleted || isCurrent ? 'text-white' : 'text-slate-500'}`}>DAY</span>
                    <span className={`text-xl font-bold ${isCompleted || isCurrent ? 'text-white' : 'text-slate-500'}`}>{day.day}</span>
                    {isCompleted && <CheckCircle size={10} className="text-white mt-1" />}
                 </div>
               );
             })}
          </div>
        </div>

        <Button variant="danger" full onClick={startEmergency} className="mb-0 shadow-lg shadow-red-900/20">
          <AlertTriangle size={18} />
          EMERGENCY CRAVING MODE
        </Button>
      </div>

      {/* Main Grid */}
      <div className="px-6 mt-8 space-y-4">
        <h3 className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-4">Quick Access</h3>
        
        <div className="grid grid-cols-2 gap-4">
          <Card onClick={() => setScreen(AppScreen.PROTOCOL_DETAIL)} className="flex flex-col items-center text-center gap-3 py-6">
            <Calendar size={28} className="text-cyan-400" />
            <span className="text-sm font-medium">Today's<br/>Protocol</span>
          </Card>
          
          <Card onClick={() => setScreen(AppScreen.PROGRESS)} className="flex flex-col items-center text-center gap-3 py-6">
            <TrendingUp size={28} className="text-emerald-400" />
            <span className="text-sm font-medium">Progress<br/>& Stats</span>
          </Card>

          <Card onClick={() => setScreen(AppScreen.KNOWLEDGE)} className="flex flex-col items-center text-center gap-3 py-6">
            <Book size={28} className="text-indigo-400" />
            <span className="text-sm font-medium">Knowledge<br/>Vault</span>
          </Card>

          <Card onClick={() => setScreen(AppScreen.BONUS)} className="flex flex-col items-center text-center gap-3 py-6">
            <Award size={28} className="text-yellow-400" />
            <span className="text-sm font-medium">Bonus<br/>Content</span>
          </Card>
        </div>

        {/* Dr Carlo Message Box with Helvetica Font */}
        <Card className="mt-4 bg-gradient-to-br from-navy-800 to-navy-900 border-none relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl -mr-16 -mt-16"></div>
          <div className="flex items-start gap-4 relative z-10">
            <div className="w-14 h-14 bg-slate-700 rounded-full flex-shrink-0 overflow-hidden border-2 border-cyan-500/30">
              <img src="https://picsum.photos/100/100" alt="Dr Carlo" className="w-full h-full object-cover" />
            </div>
            <div>
              <p className="text-xs text-cyan-400 font-bold mb-2 uppercase tracking-widest">Daily Philosophy</p>
              <p 
                className="text-base text-slate-200 leading-relaxed italic" 
                style={{ fontFamily: '"Helvetica", "Arial", sans-serif' }}
              >
                "{PROTOCOL_DAYS[currentDay-1]?.drCarloMessage}"
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );

  const renderProfile = () => {
    if (!user) return null;
    return (
      <div className="pb-24">
        <div className="bg-navy-900 p-6 pt-12 pb-10 rounded-b-3xl shadow-lg relative">
          <button 
             onClick={() => { playSound('tap'); setScreen(AppScreen.DASHBOARD); }} 
             className="absolute top-12 left-6 p-2 bg-navy-800 rounded-full text-slate-400"
          >
             <X size={20} />
          </button>
          
          <div className="flex flex-col items-center">
            <div className="relative mb-4">
              <div className="w-28 h-28 rounded-full border-4 border-cyan-500 overflow-hidden bg-navy-800">
                {user.photo ? (
                  <img src={user.photo} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <User size={40} className="text-slate-500" />
                  </div>
                )}
              </div>
              <button 
                onClick={() => { playSound('tap'); fileInputRef.current?.click(); }}
                className="absolute bottom-0 right-0 bg-cyan-500 p-2 rounded-full text-white shadow-lg hover:bg-cyan-600 transition-colors"
              >
                <Camera size={16} />
              </button>
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handlePhotoUpload}
                accept="image/*"
                className="hidden"
              />
            </div>
            
            <h1 className="text-2xl font-bold text-white">{user.name}</h1>
            <p className="text-cyan-400 text-sm font-medium">{user.city}</p>
          </div>
        </div>

        <div className="px-6 mt-6 space-y-6">
          <section>
            <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-3">Account Details</h3>
            <div className="bg-navy-900/50 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-white/5 flex items-center gap-4">
                <Mail size={18} className="text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Email</p>
                  <p className="text-slate-200">{user.email}</p>
                </div>
              </div>
              <div className="p-4 border-b border-white/5 flex items-center gap-4">
                <Hash size={18} className="text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Age</p>
                  <p className="text-slate-200">{user.age}</p>
                </div>
              </div>
              <div className="p-4 flex items-center gap-4">
                <MapPin size={18} className="text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Location</p>
                  <p className="text-slate-200">{user.city}</p>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-3">Protocol Settings</h3>
             <div className="bg-navy-900/50 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-white/5 flex justify-between items-center">
                <div>
                  <p className="text-slate-200 font-medium">Daily Cigarettes</p>
                  <p className="text-xs text-slate-500">Used for savings calculation</p>
                </div>
                <span className="text-cyan-400 font-bold">{user.cigarettesPerDay}</span>
              </div>
              <div className="p-4 flex justify-between items-center">
                <div>
                  <p className="text-slate-200 font-medium">Start Date</p>
                  <p className="text-xs text-slate-500">Protocol initialization</p>
                </div>
                <span className="text-slate-300 text-sm">{new Date(user.startDate).toLocaleDateString()}</span>
              </div>
             </div>
          </section>

          <Button variant="outline" full onClick={handleLogout} className="mt-8 border-red-900/50 text-red-400 hover:border-red-500 hover:text-red-500">
            <LogOut size={18} />
            Secure Logout
          </Button>
          
          <p className="text-center text-xs text-slate-600 mt-4 pb-4">
            Version 2.1.0 • Secure Protocol Active<br/>
            Data encrypted locally on device.
          </p>
        </div>
      </div>
    );
  }

  const renderProtocolDetail = () => {
    const day = PROTOCOL_DAYS[currentDay - 1];
    const isCompleted = completedDays.includes(day.day);

    return (
      <div className="pb-24">
         <div className="bg-navy-900 p-6 pt-12 rounded-b-3xl mb-6 sticky top-0 z-10 border-b border-slate-800">
           <div className="flex items-center gap-4 mb-4">
             <button onClick={() => { playSound('tap'); setScreen(AppScreen.DASHBOARD); }} className="p-2 bg-navy-800 rounded-full text-slate-400">
               <X size={20} />
             </button>
             <h2 className="text-xl font-bold text-white">Day {day.day}: {day.title}</h2>
           </div>
           <p className="text-cyan-400 font-medium">{day.goal}</p>
         </div>

         <div className="px-6 space-y-6">
            <section>
              <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3">Today's Checklist</h3>
              <div className="space-y-3">
                {day.checklist.map((item, i) => (
                  <label key={i} onClick={() => playSound('tap')} className="flex items-start gap-4 p-4 bg-navy-900/50 rounded-xl border border-white/5 cursor-pointer">
                    <input type="checkbox" className="mt-1 w-5 h-5 accent-cyan-500" />
                    <span className="text-sm text-slate-200">{item}</span>
                  </label>
                ))}
              </div>
            </section>

            <section>
              <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3">Protocol Actions</h3>
              <div className="space-y-4">
                <Card className="border-l-4 border-l-cyan-500">
                  <div className="flex items-center gap-3 mb-2 text-cyan-400">
                    <Wind size={20} />
                    <span className="font-bold">Breathing Routine</span>
                  </div>
                  <p className="text-sm">{day.breathingRoutine}</p>
                </Card>
                
                <Card className="border-l-4 border-l-red-500">
                  <div className="flex items-center gap-3 mb-2 text-red-400">
                    <Shield size={20} />
                    <span className="font-bold">Anti-Craving</span>
                  </div>
                  <p className="text-sm">{day.antiCravingTechnique}</p>
                </Card>

                <Card className="border-l-4 border-l-green-500">
                  <div className="flex items-center gap-3 mb-2 text-green-400">
                    <Activity size={20} />
                    <span className="font-bold">Detox Drink</span>
                  </div>
                  <p className="text-sm">{day.detoxDrink}</p>
                </Card>
              </div>
            </section>
            
            <section className="bg-slate-800/50 p-5 rounded-xl">
               <h4 className="font-bold text-white mb-2 flex items-center gap-2">
                 <Heart size={16} className="text-pink-500" /> Medical Fact
               </h4>
               <p className="text-sm text-slate-300 leading-relaxed">{day.medicalFact}</p>
            </section>

            <Button 
              full 
              variant={isCompleted ? "secondary" : "primary"}
              onClick={() => {
                toggleDayComplete(day.day);
                setScreen(AppScreen.DASHBOARD);
              }}
            >
              {isCompleted ? "Completed (Undo)" : "Complete Day"}
            </Button>
         </div>
      </div>
    );
  };

  const renderEmergency = () => (
    <div className="h-screen bg-red-950 relative overflow-hidden flex flex-col items-center justify-center p-6 text-center">
       <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-900/50 via-red-950 to-navy-950 z-0"></div>
       
       <div className="relative z-10 w-full max-w-sm">
         <AlertTriangle size={60} className="text-red-500 mx-auto mb-6 animate-bounce" />
         <h1 className="text-3xl font-bold text-white mb-2">STOP. BREATHE.</h1>
         <p className="text-red-200 mb-8">Do not ruin your progress for 5 minutes of pleasure.</p>

         <div className="w-48 h-48 rounded-full border-4 border-red-500/30 flex items-center justify-center mx-auto mb-10 relative">
           <div className={`absolute inset-0 border-4 border-red-500 rounded-full transition-all duration-1000`} style={{clipPath: `inset(${100 - (emergencyTimer/60)*100}% 0 0 0)`}}></div>
           <span className="text-5xl font-mono font-bold text-white">{emergencyTimer}s</span>
         </div>

         <div className="space-y-3 text-left bg-red-900/30 p-6 rounded-xl backdrop-blur-md mb-8">
           <p className="text-white font-bold">1. Drink a full glass of cold water.</p>
           <p className="text-white font-bold">2. Take 5 deep breaths.</p>
           <p className="text-white font-bold">3. Remember why you started.</p>
         </div>

         <Button variant="secondary" full onClick={() => {
           playSound('success');
           setEmergencyActive(false);
           setScreen(AppScreen.DASHBOARD);
         }}>
           I Am In Control Now
         </Button>
       </div>
    </div>
  );

  const renderKnowledge = () => (
    <div className="pb-24 pt-12 px-6">
      <div className="flex items-center gap-4 mb-8">
         <button onClick={() => { playSound('tap'); setScreen(AppScreen.DASHBOARD); }} className="p-2 bg-navy-800 rounded-full text-slate-400">
           <X size={20} />
         </button>
         <h2 className="text-2xl font-bold text-white">Knowledge Vault</h2>
       </div>

       <div className="space-y-6">
         {KNOWLEDGE_ARTICLES.map(article => (
           <Card key={article.id} className="group">
             <div className="h-32 bg-navy-800 rounded-lg mb-4 overflow-hidden relative">
               <div className="absolute inset-0 flex items-center justify-center text-slate-600">
                 {/* Placeholder for realistic illustration */}
                 <span className="text-xs uppercase tracking-widest">{article.imageAlt}</span>
               </div>
             </div>
             <h3 className="text-lg font-bold text-white mb-2">{article.title}</h3>
             <ul className="list-disc list-inside text-sm text-slate-400 mb-4 space-y-1">
               {article.points.map((p, i) => <li key={i}>{p}</li>)}
             </ul>
             <div className="bg-cyan-900/20 p-3 rounded border-l-2 border-cyan-500">
               <p className="text-xs text-cyan-300 italic">"{article.message}" - Dr. Carlo</p>
             </div>
           </Card>
         ))}
       </div>
    </div>
  );

  const renderProgress = () => {
    // Mock calculations
    const daysClean = completedDays.length;
    const packsSaved = Math.floor((daysClean * parseInt(user?.cigarettesPerDay || "0")) / 20);
    const moneySaved = packsSaved * 55; // Avg pack price ZAR

    return (
      <div className="pb-24 pt-12 px-6">
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => { playSound('tap'); setScreen(AppScreen.DASHBOARD); }} className="p-2 bg-navy-800 rounded-full text-slate-400">
            <X size={20} />
          </button>
          <h2 className="text-2xl font-bold text-white">Recovery Stats</h2>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="text-center py-6 bg-gradient-to-br from-green-900/50 to-navy-900">
             <p className="text-slate-400 text-xs uppercase mb-1">Money Saved</p>
             <p className="text-2xl font-bold text-green-400">R {moneySaved}</p>
          </Card>
          <Card className="text-center py-6 bg-gradient-to-br from-blue-900/50 to-navy-900">
             <p className="text-slate-400 text-xs uppercase mb-1">Cigs Avoided</p>
             <p className="text-2xl font-bold text-blue-400">~{daysClean * parseInt(user?.cigarettesPerDay || "10")}</p>
          </Card>
        </div>

        <h3 className="text-white font-bold mb-4">Badges</h3>
        <div className="flex gap-4 overflow-x-auto pb-4">
           {['24 Hours', '3 Days', '7 Days', '14 Days', '21 Days'].map((badge, i) => {
             const unlocked = daysClean >= [1,3,7,14,21][i];
             return (
               <div key={badge} className={`flex-shrink-0 w-24 h-24 rounded-full flex flex-col items-center justify-center border-2 ${unlocked ? 'border-yellow-500 bg-yellow-500/10' : 'border-slate-700 bg-slate-800 grayscale opacity-50'}`}>
                 <Award size={24} className={unlocked ? 'text-yellow-500' : 'text-slate-500'} />
                 <span className="text-xs text-white font-bold mt-1">{badge}</span>
               </div>
             )
           })}
        </div>

        <h3 className="text-white font-bold mb-4 mt-6">Health Timeline</h3>
        <div className="space-y-4">
          {[
            { label: 'Pulse Rate Normal', time: '20 min', val: 100 },
            { label: 'Oxygen Levels', time: '8 hours', val: daysClean > 0 ? 100 : 50 },
            { label: 'Nicotine Free', time: '48 hours', val: daysClean > 2 ? 100 : (daysClean/2)*100 },
            { label: 'Lung Function', time: '2 weeks', val: daysClean > 14 ? 100 : (daysClean/14)*50 },
          ].map((stat, i) => (
             <div key={i}>
               <div className="flex justify-between text-xs text-slate-400 mb-1">
                 <span>{stat.label}</span>
                 <span>{stat.time}</span>
               </div>
               <div className="h-2 bg-navy-800 rounded-full overflow-hidden">
                 <div className="h-full bg-cyan-500" style={{width: `${Math.min(100, stat.val)}%`}}></div>
               </div>
             </div>
          ))}
        </div>
      </div>
    );
  };

  const renderBonuses = () => (
    <div className="pb-24 pt-12 px-6">
       <div className="flex items-center gap-4 mb-8">
         <button onClick={() => { playSound('tap'); setScreen(AppScreen.DASHBOARD); }} className="p-2 bg-navy-800 rounded-full text-slate-400">
           <X size={20} />
         </button>
         <h2 className="text-2xl font-bold text-white">Bonus Content</h2>
       </div>

       <Card className="mb-4 border-yellow-500/30 bg-yellow-900/5">
         <div className="flex items-center gap-3 mb-3">
           <Award className="text-yellow-500" />
           <h3 className="font-bold text-white">Success Stories</h3>
         </div>
         <div className="space-y-4">
           {TESTIMONIALS.map((t, i) => (
             <div key={i} className="text-sm border-b border-white/5 pb-4 mb-4 last:border-0 last:mb-0">
               <div className="flex items-center gap-3 mb-2">
                  <img src={t.photoUrl} alt={t.name} className="w-10 h-10 rounded-full object-cover border border-cyan-500/30" />
                  <div>
                    <span className="font-bold text-white block">{t.name}</span>
                    <span className="text-xs text-slate-400">{t.location}</span>
                  </div>
                  <div className="ml-auto flex text-yellow-500 text-xs">{'★'.repeat(t.rating)}</div>
               </div>
               <p className="text-slate-300 italic">"{t.text}"</p>
             </div>
           ))}
         </div>
       </Card>
       
       <h3 className="text-white font-bold mb-4">Premium Ebooks (Unlocked)</h3>
       <div className="space-y-4">
         <Card className="flex items-center gap-4">
           <div className="w-12 h-16 bg-slate-700 rounded flex items-center justify-center flex-shrink-0">
             <Book size={20} className="text-slate-400" />
           </div>
           <div>
             <h4 className="font-bold text-white text-sm">Breathe Free 21™: The Complete Quit Smoking Transformation</h4>
             <button 
               onClick={() => handleDownload("Breathe Free 21™: The Complete Quit Smoking Transformation")}
               className="text-cyan-400 text-xs font-bold mt-1 uppercase hover:text-cyan-300 transition-colors"
             >
               Download PDF
             </button>
           </div>
         </Card>
         <Card className="flex items-center gap-4">
           <div className="w-12 h-16 bg-slate-700 rounded flex items-center justify-center flex-shrink-0">
             <Book size={20} className="text-slate-400" />
           </div>
           <div>
             <h4 className="font-bold text-white text-sm">Quit Smoking in 21 Days: A Simple Guide</h4>
             <p className="text-xs text-slate-400 mb-1">by Doctor O'Donovan</p>
             <button 
               onClick={() => handleDownload("Quit Smoking in 21 Days: A Simple Guide")}
               className="text-cyan-400 text-xs font-bold uppercase hover:text-cyan-300 transition-colors"
             >
               Download PDF
             </button>
           </div>
         </Card>
       </div>
    </div>
  );

  const renderGames = () => {
    if (activeGame === 'memory') return <MemoryGame onBack={() => { playSound('tap'); setActiveGame(null); }} />;
    if (activeGame === 'reflex') return <ReflexGame onBack={() => { playSound('tap'); setActiveGame(null); }} />;

    return (
      <div className="pb-24 pt-12 px-6 h-full flex flex-col">
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => { playSound('tap'); setScreen(AppScreen.DASHBOARD); }} className="p-2 bg-navy-800 rounded-full text-slate-400">
            <X size={20} />
          </button>
          <h2 className="text-2xl font-bold text-white">Distraction Games</h2>
        </div>
        
        <div className="grid gap-4">
          <Card onClick={() => setActiveGame('memory')} className="flex items-center justify-between group hover:bg-navy-800 transition-colors cursor-pointer border border-cyan-500/20">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-cyan-900/30 flex items-center justify-center text-cyan-400 group-hover:bg-cyan-500 group-hover:text-white transition-all">
                <Brain size={24} />
              </div>
              <div>
                <h4 className="font-bold text-white text-lg">Neural Match</h4>
                <p className="text-xs text-slate-400">Memory & focus training</p>
              </div>
            </div>
            <ChevronRight size={20} className="text-slate-600 group-hover:text-white" />
          </Card>

          <Card onClick={() => setActiveGame('reflex')} className="flex items-center justify-between group hover:bg-navy-800 transition-colors cursor-pointer border border-red-500/20">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-red-900/30 flex items-center justify-center text-red-400 group-hover:bg-red-500 group-hover:text-white transition-all">
                <Target size={24} />
              </div>
              <div>
                <h4 className="font-bold text-white text-lg">Reflex Focus</h4>
                <p className="text-xs text-slate-400">Reaction time drill</p>
              </div>
            </div>
            <ChevronRight size={20} className="text-slate-600 group-hover:text-white" />
          </Card>
        </div>

        <div className="mt-auto bg-navy-900/50 p-4 rounded-xl border border-white/5">
           <p className="text-sm text-slate-400 text-center italic">"When a craving hits, distract the brain for 3 minutes. These tools are designed to break the loop." - Dr. Carlo</p>
        </div>
      </div>
    );
  };

  // --- Render Switcher ---

  const renderScreen = () => {
    switch(screen) {
      case AppScreen.WELCOME: return renderWelcome();
      case AppScreen.LOGIN: return renderLogin();
      case AppScreen.REGISTER: return renderRegister();
      case AppScreen.VERIFY: return renderVerify();
      case AppScreen.SETUP: return renderSetup();
      case AppScreen.DASHBOARD: return renderDashboard();
      case AppScreen.PROTOCOL_DETAIL: return renderProtocolDetail();
      case AppScreen.EMERGENCY: return renderEmergency();
      case AppScreen.KNOWLEDGE: return renderKnowledge();
      case AppScreen.PROGRESS: return renderProgress();
      case AppScreen.BONUS: return renderBonuses();
      case AppScreen.GAMES: return renderGames();
      case AppScreen.PROFILE: return renderProfile();
      case AppScreen.AUDIO: return renderGames(); 
      default: return renderDashboard();
    }
  };

  // --- Bottom Nav (Only visible on authenticated screens) ---
  const showNav = [AppScreen.DASHBOARD, AppScreen.PROTOCOL_DETAIL, AppScreen.PROGRESS, AppScreen.KNOWLEDGE, AppScreen.GAMES, AppScreen.BONUS, AppScreen.PROFILE].includes(screen);

  return (
    <div className="min-h-screen bg-navy-950 text-slate-50 font-sans selection:bg-cyan-500/30">
      {renderScreen()}
      
      {showNav && (
        <div className="fixed bottom-0 left-0 w-full bg-navy-900/90 backdrop-blur-md border-t border-white/5 py-4 px-6 flex justify-between items-center z-50">
           <button onClick={() => { playSound('tap'); setScreen(AppScreen.DASHBOARD); }} className={`flex flex-col items-center gap-1 ${screen === AppScreen.DASHBOARD ? 'text-cyan-400' : 'text-slate-500'}`}>
             <Calendar size={20} />
             <span className="text-[10px] font-bold">Today</span>
           </button>
           <button onClick={() => { playSound('tap'); setScreen(AppScreen.PROGRESS); }} className={`flex flex-col items-center gap-1 ${screen === AppScreen.PROGRESS ? 'text-cyan-400' : 'text-slate-500'}`}>
             <TrendingUp size={20} />
             <span className="text-[10px] font-bold">Progress</span>
           </button>
           <div className="relative -top-6">
             <button onClick={startEmergency} className="w-14 h-14 rounded-full bg-gradient-to-r from-red-600 to-red-500 flex items-center justify-center shadow-lg shadow-red-900/50 border-4 border-navy-950 transform hover:scale-110 transition-transform">
               <AlertTriangle size={24} className="text-white" />
             </button>
           </div>
           <button onClick={() => { playSound('tap'); setScreen(AppScreen.GAMES); }} className={`flex flex-col items-center gap-1 ${screen === AppScreen.GAMES ? 'text-cyan-400' : 'text-slate-500'}`}>
             <Gamepad2 size={20} />
             <span className="text-[10px] font-bold">Games</span>
           </button>
           <button onClick={() => { playSound('tap'); setScreen(AppScreen.PROFILE); }} className={`flex flex-col items-center gap-1 ${screen === AppScreen.PROFILE ? 'text-cyan-400' : 'text-slate-500'}`}>
             <User size={20} />
             <span className="text-[10px] font-bold">Profile</span>
           </button>
        </div>
      )}
    </div>
  );
}