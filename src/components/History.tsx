import { useEffect, useState } from 'react';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, where, orderBy, onSnapshot, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { GenerationRecord, SEOResult } from '../types';
import { Trash2, Calendar, ChevronRight, ChevronDown, Share2, Check, Copy, Globe, Lock, ExternalLink, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface HistoryProps {
  onSelect: (topic: string, result: SEOResult, advanced?: { primaryKeywords?: string; targetAudience?: string }) => void;
}

export function History({ onSelect }: HistoryProps) {
  const [generations, setGenerations] = useState<GenerationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'generations'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setGenerations(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as GenerationRecord)));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'generations');
    });

    return () => unsubscribe();
  }, []);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteDoc(doc(db, 'generations', id));
      setDeleteConfirmId(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `generations/${id}`);
    }
  };

  const toggleShare = async (gen: GenerationRecord, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await updateDoc(doc(db, 'generations', gen.id), {
        isShared: !gen.isShared
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `generations/${gen.id}`);
    }
  };

  const copyShareLink = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}?share=${id}`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleLoad = (gen: GenerationRecord, e: React.MouseEvent) => {
    e.stopPropagation();
    const { titles, alternativeTitles, titleAnalysis, tags, hashtags, description, primaryKeywords, targetAudience } = gen;
    onSelect(
      gen.topic, 
      { titles, alternativeTitles, titleAnalysis, tags, hashtags, description },
      { primaryKeywords, targetAudience }
    );
  };

  if (loading) return (
    <div className="space-y-4">
      {[1, 2, 3].map(i => (
        <div key={i} className="h-20 bg-white border border-gray-100 rounded-2xl animate-pulse" />
      ))}
    </div>
  );

  if (generations.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <Calendar className="w-8 h-8 text-gray-300" />
        </div>
        <h3 className="text-lg font-bold text-gray-900">No history found</h3>
        <p className="text-gray-500 max-w-xs mx-auto mt-2">Your generated SEO content will appear here once you save them.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <AnimatePresence initial={false}>
        {generations.map((gen, index) => (
          <motion.div
            key={gen.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            onClick={() => setExpandedId(expandedId === gen.id ? null : gen.id)}
            className={cn(
              "bg-white border transition-all cursor-pointer group",
              expandedId === gen.id 
                ? "rounded-[2rem] border-red-600 ring-4 ring-red-600/5 shadow-2xl" 
                : "rounded-2xl border-gray-200 hover:border-red-600 shadow-sm"
            )}
          >
          <div className="p-5 flex items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-black text-gray-900 truncate tracking-tight">{gen.topic}</h4>
                {gen.isShared && (
                  <span className="flex items-center gap-1 text-[8px] font-black uppercase tracking-widest text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-red-100">
                    <Globe className="w-2 h-2" />
                    Public
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  <Calendar className="w-3 h-3" />
                  {new Date(gen.createdAt).toLocaleDateString()}
                </div>
                <div className="w-1 h-1 bg-gray-200 rounded-full" />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  {gen.titles.length + (gen.alternativeTitles?.length || 0)} Titles
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {deleteConfirmId === gen.id ? (
                <div className="flex items-center gap-1 animate-in fade-in zoom-in duration-200">
                  <button
                    onClick={(e) => handleDelete(gen.id, e)}
                    className="px-3 py-1.5 bg-red-600 text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(null); }}
                    className="px-3 py-1.5 bg-gray-100 text-gray-600 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  <button
                    onClick={(e) => handleLoad(gen, e)}
                    title="Load into Generator"
                    className="p-2.5 text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-xl transition-all"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => toggleShare(gen, e)}
                    title={gen.isShared ? "Make Private" : "Make Public"}
                    className={cn(
                      "p-2.5 rounded-xl transition-all",
                      gen.isShared ? "text-red-600 bg-red-50 hover:bg-red-100" : "text-gray-400 hover:text-red-600 hover:bg-red-50"
                    )}
                  >
                    {gen.isShared ? <Globe className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                  </button>
                  {gen.isShared && (
                    <button
                      onClick={(e) => copyShareLink(gen.id, e)}
                      title="Copy Share Link"
                      className="p-2.5 text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-xl transition-all"
                    >
                      {copiedId === gen.id ? <Check className="w-4 h-4 text-green-500" /> : <Share2 className="w-4 h-4" />}
                    </button>
                  )}
                  <button
                    onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(gen.id); }}
                    className="p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
              <div className="w-px h-4 bg-gray-100 mx-1" />
              <div className={cn(
                "p-1 rounded-full transition-transform duration-300",
                expandedId === gen.id ? "rotate-180 bg-red-600 text-white" : "text-gray-400"
              )}>
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </div>

          <AnimatePresence>
            {expandedId === gen.id && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="px-6 pb-8 pt-2 space-y-8">
                  <div className="h-px bg-gray-100 w-full" />
                  
                  {/* Quick Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-red-600 rounded-full" />
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Primary Titles</p>
                      </div>
                      <div className="space-y-2">
                        {gen.titles.map((t, i) => (
                          <p key={i} className="text-sm font-bold text-gray-800 leading-tight">• {t}</p>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-red-600 rounded-full" />
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Description</p>
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed line-clamp-6 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                        {gen.description}
                      </p>
                    </div>
                  </div>

                  {/* Analysis Preview */}
                  {gen.titleAnalysis && gen.titleAnalysis.length > 0 && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-red-600 rounded-full" />
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Performance Analysis</p>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {gen.titleAnalysis.slice(0, 4).map((analysis, i) => (
                          <div key={i} className="p-3 bg-white border border-gray-100 rounded-xl shadow-sm space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-black text-gray-900">#{i + 1}</span>
                              <span className={cn(
                                "text-[10px] font-black px-1.5 py-0.5 rounded",
                                analysis.score >= 80 ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
                              )}>
                                {analysis.score}
                              </span>
                            </div>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest truncate">
                              CTR: {analysis.ctrPotential}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {gen.hashtags.map((tag, i) => (
                      <span key={i} className="text-[10px] font-black text-red-600 bg-red-50 px-2 py-1 rounded-lg border border-red-100 uppercase tracking-wider">
                        #{tag.replace('#', '')}
                      </span>
                    ))}
                  </div>

                  <button
                    onClick={(e) => handleLoad(gen, e)}
                    className="w-full py-4 bg-red-600 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-3 hover:bg-red-700 transition-all shadow-xl hover:shadow-red-600/20 active:scale-[0.98]"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Open in Generator
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      ))}
      </AnimatePresence>
    </div>
  );
}
