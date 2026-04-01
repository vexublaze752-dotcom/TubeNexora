import { useState, useEffect, Component, ErrorInfo, ReactNode } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from './firebase';
import { Auth } from './components/Auth';
import { Generator } from './components/Generator';
import { History } from './components/History';
import { HelpBot } from './components/HelpBot';
import { SharedView } from './components/SharedView';
import { ThumbnailAnalyzer } from './components/ThumbnailAnalyzer';
import { LoginPage } from './components/LoginPage';
import { AdminPanel } from './components/AdminPanel';
import { SEOResult } from './types';
import { Youtube, Sparkles, History as HistoryIcon, LayoutGrid, Info, Image as ImageIcon, AlertTriangle, X, Send } from 'lucide-react';
import { cn } from './lib/utils';
import { db, collection, addDoc } from './firebase';
import { motion, AnimatePresence } from 'motion/react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col items-center justify-center p-8 text-center">
          <div className="w-20 h-20 bg-red-600 rounded-3xl flex items-center justify-center mb-8 rotate-12">
            <AlertTriangle className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-black tracking-tighter uppercase mb-4">Something went wrong</h1>
          <div className="bg-white/5 border border-white/10 p-6 rounded-2xl max-w-lg w-full mb-8">
            <p className="text-red-500 font-mono text-sm break-all">
              {this.state.error?.message || "An unexpected error occurred."}
            </p>
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="px-8 py-4 bg-red-600 text-white rounded-2xl font-bold hover:bg-red-700 transition-all active:scale-[0.98]"
          >
            Reload Application
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}

function AppContent() {
  const [user] = useAuthState(auth);
  const [activeTab, setActiveTab] = useState<'generator' | 'history' | 'thumbnail'>('generator');
  const [sharedId, setSharedId] = useState<string | null>(null);
  const [initialGeneratorData, setInitialGeneratorData] = useState<{ topic: string; result: SEOResult } | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showComingSoon, setShowComingSoon] = useState(false);
  const [isHelpBotOpen, setIsHelpBotOpen] = useState(false);
  const [reportTopic, setReportTopic] = useState('');
  const [reportDescription, setReportDescription] = useState('');
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);

  const isAdmin = user?.email === 'admin@tubenexora.com';

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const share = params.get('share');
    if (share) {
      setSharedId(share);
    }
  }, []);

  const handleCloseShared = () => {
    setSharedId(null);
    window.history.replaceState({}, '', window.location.pathname);
  };

  const handleLoadFromHistory = (topic: string, result: SEOResult, advanced?: { primaryKeywords?: string; targetAudience?: string }) => {
    setInitialGeneratorData({ topic, result, ...advanced });
    setActiveTab('generator');
  };

  if (!user && !sharedId) {
    return <LoginPage />;
  }

  if (isAdmin) {
    return <AdminPanel />;
  }

  const handleSendReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !reportTopic || !reportDescription) return;

    try {
      setIsSubmittingReport(true);
      await addDoc(collection(db, 'reports'), {
        userId: user.uid,
        topic: reportTopic,
        description: reportDescription,
        status: 'pending',
        createdAt: new Date().toISOString()
      });
      setShowReportModal(false);
      setReportTopic('');
      setReportDescription('');
      alert('Report submitted successfully!');
    } catch (error) {
      console.error('Error submitting report:', error);
      alert('Failed to submit report.');
    } finally {
      setIsSubmittingReport(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-gray-900 font-sans selection:bg-red-600 selection:text-white flex flex-col">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 bg-[#0A0A0A] backdrop-blur-xl border-b border-white/5">
        <div className="max-w-[1600px] mx-auto px-6">
          <div className="flex justify-between h-20 items-center">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-red-600 rounded-[14px] flex items-center justify-center shadow-2xl shadow-red-600/20">
                <Youtube className="w-6 h-6 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black tracking-tight leading-none text-white">TubeNexora</span>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500 mt-1">AI Optimization Suite</span>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="hidden md:flex items-center gap-8 text-sm font-bold uppercase tracking-widest text-gray-500">
                <button 
                  onClick={() => setShowComingSoon(true)}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Docs
                </button>
                <button 
                  onClick={() => setShowComingSoon(true)}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Pricing
                </button>
                <button 
                  onClick={() => setIsHelpBotOpen(true)}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Support
                </button>
              </div>
              <div className="h-8 w-px bg-white/10 hidden md:block" />
              <Auth />
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-[1600px] w-full mx-auto p-6 md:p-10">
        {sharedId ? (
          <SharedView id={sharedId} onClose={handleCloseShared} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Sidebar Navigation */}
            <div className="lg:col-span-3 space-y-10">
              <div className="space-y-6">
                <div className="space-y-2">
                  <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 px-4">Main Navigation</h2>
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => setActiveTab('generator')}
                      className={cn(
                        "flex items-center gap-3 px-4 py-3.5 rounded-2xl font-bold transition-all text-sm",
                        activeTab === 'generator' 
                          ? "bg-red-600 text-white shadow-2xl shadow-red-600/20" 
                          : "text-gray-500 hover:bg-gray-100"
                      )}
                    >
                      <LayoutGrid className="w-4 h-4" />
                      SEO Generator
                    </button>
                    <button
                      onClick={() => setActiveTab('thumbnail')}
                      className={cn(
                        "flex items-center gap-3 px-4 py-3.5 rounded-2xl font-bold transition-all text-sm",
                        activeTab === 'thumbnail' 
                          ? "bg-red-600 text-white shadow-2xl shadow-red-600/20" 
                          : "text-gray-500 hover:bg-gray-100"
                      )}
                    >
                      <ImageIcon className="w-4 h-4" />
                      Thumbnail Analyzer
                    </button>
                    <button
                      onClick={() => setActiveTab('history')}
                      className={cn(
                        "flex items-center gap-3 px-4 py-3.5 rounded-2xl font-bold transition-all text-sm",
                        activeTab === 'history' 
                          ? "bg-red-600 text-white shadow-2xl shadow-red-600/20" 
                          : "text-gray-500 hover:bg-gray-100"
                      )}
                    >
                      <HistoryIcon className="w-4 h-4" />
                      Saved History
                    </button>
                    <button
                      onClick={() => setShowReportModal(true)}
                      className="flex items-center gap-3 px-4 py-3.5 rounded-2xl font-bold transition-all text-sm text-gray-500 hover:bg-red-500/5 hover:text-red-500"
                    >
                      <AlertTriangle className="w-4 h-4" />
                      Report Issue
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 px-4">Insights</h2>
                  <div className="p-6 bg-red-50/50 rounded-[2rem] border border-red-100 space-y-4">
                    <div className="flex items-center gap-2 text-red-600">
                      <Sparkles className="w-4 h-4" />
                      <span className="font-bold text-xs uppercase tracking-widest">AI Tip</span>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed font-medium">
                      Try the <span className="text-red-600 font-bold italic">"Human Optimized"</span> strategy for better audience retention and emotional connection.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-10 border-t border-gray-100">
                <div className="flex items-center gap-3 px-4">
                  <div className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">System Online</span>
                </div>
              </div>
            </div>

            {/* Main Content Area */}
            <div className="lg:col-span-9">
              <div className="mb-10 space-y-2">
                <h1 className="text-4xl font-black tracking-tight text-gray-900 uppercase">
                  {activeTab === 'generator' ? 'SEO Optimization' : activeTab === 'thumbnail' ? 'Visual Analysis' : 'Your History'}
                </h1>
                <p className="text-gray-500 font-medium">
                  {activeTab === 'generator' ? 'Generate high-converting titles, tags, and descriptions.' : activeTab === 'thumbnail' ? 'Analyze and improve your video thumbnails for higher CTR.' : 'Access and manage your previously generated SEO content.'}
                </p>
              </div>
              <AnimatePresence mode="wait">
                {activeTab === 'generator' ? (
                  <motion.div
                    key="generator"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                  >
                    <Generator initialData={initialGeneratorData} onClearInitial={() => setInitialGeneratorData(null)} />
                  </motion.div>
                ) : activeTab === 'thumbnail' ? (
                  <motion.div
                    key="thumbnail"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                  >
                    <ThumbnailAnalyzer />
                  </motion.div>
                ) : (
                  <motion.div
                    key="history"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                  >
                    <History onSelect={handleLoadFromHistory} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-4">
          <div className="flex items-center justify-center gap-2 opacity-30 grayscale">
            <Youtube className="w-5 h-5" />
            <span className="font-black tracking-tighter">TubeNexora</span>
          </div>
          <p className="text-xs text-gray-400 font-medium uppercase tracking-widest">
            Powered by Gemini AI • Built for Creators
          </p>
        </div>
      </footer>

      {/* Help Bot */}
      <HelpBot isOpen={isHelpBotOpen} onOpenChange={setIsHelpBotOpen} />

      {/* Report Modal */}
      <AnimatePresence>
        {showReportModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowReportModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-gray-100 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                  </div>
                  <h2 className="text-xl font-black tracking-tight uppercase">Report an Issue</h2>
                </div>
                <button onClick={() => setShowReportModal(false)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <form onSubmit={handleSendReport} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 px-1">Topic</label>
                  <input
                    type="text"
                    required
                    value={reportTopic}
                    onChange={(e) => setReportTopic(e.target.value)}
                    placeholder="e.g., Generator not working, UI bug..."
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-red-600 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 px-1">Description</label>
                  <textarea
                    required
                    value={reportDescription}
                    onChange={(e) => setReportDescription(e.target.value)}
                    placeholder="Please describe the issue in detail..."
                    rows={4}
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-red-600 transition-all resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingReport}
                  className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-red-600 text-white rounded-2xl font-bold hover:bg-red-700 transition-all active:scale-[0.98] shadow-2xl shadow-red-600/20 disabled:opacity-50"
                >
                  {isSubmittingReport ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  {isSubmittingReport ? 'Submitting...' : 'Submit Report'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Coming Soon Modal */}
      <AnimatePresence>
        {showComingSoon && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowComingSoon(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl overflow-hidden p-10 text-center space-y-6"
            >
              <div className="w-20 h-20 bg-red-100 rounded-3xl flex items-center justify-center mx-auto rotate-12">
                <Sparkles className="w-10 h-10 text-red-600" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-black tracking-tight uppercase">Coming Soon</h2>
                <p className="text-gray-500 font-medium">
                  We're working hard to bring you comprehensive documentation and flexible pricing plans. Stay tuned!
                </p>
              </div>
              <button
                onClick={() => setShowComingSoon(false)}
                className="w-full py-4 bg-red-600 text-white rounded-2xl font-bold hover:bg-red-700 transition-all active:scale-[0.98]"
              >
                Got it
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
