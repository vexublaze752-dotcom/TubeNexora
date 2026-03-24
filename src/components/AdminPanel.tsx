import { useState, useEffect } from 'react';
import { db, auth, logout, collection, query, orderBy, onSnapshot, updateDoc, doc, deleteDoc } from '../firebase';
import { 
  Users, 
  FileText, 
  AlertTriangle, 
  LogOut, 
  LayoutDashboard, 
  CheckCircle2, 
  XCircle, 
  Trash2,
  ChevronRight,
  Search,
  Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface Report {
  id: string;
  userId: string;
  topic: string;
  description: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: string;
}

interface Generation {
  id: string;
  userId: string;
  topic: string;
  createdAt: string;
}

export function AdminPanel() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'reports' | 'generations'>('dashboard');
  const [reports, setReports] = useState<Report[]>([]);
  const [generations, setGenerations] = useState<Generation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const reportsQuery = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
    const generationsQuery = query(collection(db, 'generations'), orderBy('createdAt', 'desc'));

    const unsubReports = onSnapshot(reportsQuery, (snapshot) => {
      setReports(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Report)));
    });

    const unsubGenerations = onSnapshot(generationsQuery, (snapshot) => {
      setGenerations(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Generation)));
      setLoading(false);
    });

    return () => {
      unsubReports();
      unsubGenerations();
    };
  }, []);

  const updateReportStatus = async (id: string, status: 'resolved' | 'dismissed') => {
    try {
      await updateDoc(doc(db, 'reports', id), { status });
    } catch (error) {
      console.error('Error updating report:', error);
    }
  };

  const deleteGeneration = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this generation?')) {
      try {
        await deleteDoc(doc(db, 'generations', id));
      } catch (error) {
        console.error('Error deleting generation:', error);
      }
    }
  };

  const stats = {
    totalReports: reports.length,
    pendingReports: reports.filter(r => r.status === 'pending').length,
    totalGenerations: generations.length,
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 flex flex-col">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-black tracking-tighter uppercase">Admin</span>
          </div>

          <nav className="space-y-2">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all text-sm",
                activeTab === 'dashboard' ? "bg-red-600 text-white" : "text-gray-500 hover:bg-white/5"
              )}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all text-sm",
                activeTab === 'reports' ? "bg-red-600 text-white" : "text-gray-500 hover:bg-white/5"
              )}
            >
              <AlertTriangle className="w-4 h-4" />
              Reports
              {stats.pendingReports > 0 && (
                <span className="ml-auto bg-white text-red-600 px-1.5 py-0.5 rounded-md text-[10px]">
                  {stats.pendingReports}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('generations')}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all text-sm",
                activeTab === 'generations' ? "bg-red-600 text-white" : "text-gray-500 hover:bg-white/5"
              )}
            >
              <FileText className="w-4 h-4" />
              Generations
            </button>
          </nav>
        </div>

        <div className="mt-auto p-8 border-t border-white/10">
          <button
            onClick={() => logout()}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-gray-500 hover:text-red-500 hover:bg-red-500/5 transition-all text-sm"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-10 overflow-y-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <h1 className="text-3xl font-black uppercase tracking-tight">Dashboard Overview</h1>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/5 border border-white/10 p-6 rounded-3xl space-y-4">
                  <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center">
                    <Users className="w-6 h-6 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Total Users</p>
                    <p className="text-3xl font-black">--</p>
                  </div>
                </div>
                <div className="bg-white/5 border border-white/10 p-6 rounded-3xl space-y-4">
                  <div className="w-12 h-12 bg-red-500/10 rounded-2xl flex items-center justify-center">
                    <FileText className="w-6 h-6 text-red-500" />
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Total Generations</p>
                    <p className="text-3xl font-black">{stats.totalGenerations}</p>
                  </div>
                </div>
                <div className="bg-white/5 border border-white/10 p-6 rounded-3xl space-y-4">
                  <div className="w-12 h-12 bg-yellow-500/10 rounded-2xl flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-yellow-500" />
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Pending Reports</p>
                    <p className="text-3xl font-black">{stats.pendingReports}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
                <div className="p-6 border-b border-white/10 flex justify-between items-center">
                  <h2 className="font-bold uppercase tracking-widest text-sm">Recent Reports</h2>
                  <button onClick={() => setActiveTab('reports')} className="text-red-500 text-xs font-bold hover:underline">View All</button>
                </div>
                <div className="divide-y divide-white/10">
                  {reports.slice(0, 5).map((report) => (
                    <div key={report.id} className="p-6 flex items-center justify-between hover:bg-white/5 transition-colors">
                      <div className="space-y-1">
                        <p className="font-bold">{report.topic}</p>
                        <p className="text-xs text-gray-500 truncate max-w-md">{report.description}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                          report.status === 'pending' ? "bg-yellow-500/10 text-yellow-500" :
                          report.status === 'resolved' ? "bg-green-500/10 text-green-500" :
                          "bg-gray-500/10 text-gray-500"
                        )}>
                          {report.status}
                        </span>
                        <ChevronRight className="w-4 h-4 text-gray-600" />
                      </div>
                    </div>
                  ))}
                  {reports.length === 0 && (
                    <div className="p-10 text-center text-gray-500">No reports found.</div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'reports' && (
            <motion.div
              key="reports"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="flex justify-between items-end">
                <h1 className="text-3xl font-black uppercase tracking-tight">User Reports</h1>
                <div className="flex gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input type="text" placeholder="Search reports..." className="bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-red-600/50" />
                  </div>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/5">
                      <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-500">Topic</th>
                      <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-500">Description</th>
                      <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-500">Status</th>
                      <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-500 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {reports.map((report) => (
                      <tr key={report.id} className="hover:bg-white/5 transition-colors">
                        <td className="p-6 font-bold">{report.topic}</td>
                        <td className="p-6 text-sm text-gray-400 max-w-xs truncate">{report.description}</td>
                        <td className="p-6">
                          <span className={cn(
                            "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                            report.status === 'pending' ? "bg-yellow-500/10 text-yellow-500" :
                            report.status === 'resolved' ? "bg-green-500/10 text-green-500" :
                            "bg-gray-500/10 text-gray-500"
                          )}>
                            {report.status}
                          </span>
                        </td>
                        <td className="p-6 text-right">
                          <div className="flex justify-end gap-2">
                            {report.status === 'pending' && (
                              <>
                                <button 
                                  onClick={() => updateReportStatus(report.id, 'resolved')}
                                  className="p-2 bg-green-500/10 text-green-500 rounded-lg hover:bg-green-500/20 transition-colors"
                                  title="Resolve"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => updateReportStatus(report.id, 'dismissed')}
                                  className="p-2 bg-gray-500/10 text-gray-500 rounded-lg hover:bg-gray-500/20 transition-colors"
                                  title="Dismiss"
                                >
                                  <XCircle className="w-4 h-4" />
                                </button>
                              </>
                            )}
                            <button 
                              onClick={async () => {
                                if(window.confirm('Delete this report?')) {
                                  await deleteDoc(doc(db, 'reports', report.id));
                                }
                              }}
                              className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'generations' && (
            <motion.div
              key="generations"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <h1 className="text-3xl font-black uppercase tracking-tight">All Generations</h1>
              
              <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/5">
                      <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-500">Topic</th>
                      <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-500">User ID</th>
                      <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-500">Date</th>
                      <th className="p-6 text-xs font-black uppercase tracking-widest text-gray-500 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {generations.map((gen) => (
                      <tr key={gen.id} className="hover:bg-white/5 transition-colors">
                        <td className="p-6 font-bold">{gen.topic}</td>
                        <td className="p-6 text-xs text-gray-500 font-mono">{gen.userId}</td>
                        <td className="p-6 text-sm text-gray-400">{new Date(gen.createdAt).toLocaleDateString()}</td>
                        <td className="p-6 text-right">
                          <button 
                            onClick={() => deleteGeneration(gen.id)}
                            className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function ShieldCheck(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
