import { useState, useEffect } from 'react';
import { generateSEO } from '../geminiService';
import { SEOResult, Tone, Optimization } from '../types';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { Sparkles, Copy, Check, Loader2, Save, Settings2, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface GeneratorProps {
  initialData?: { 
    topic: string; 
    result: SEOResult; 
    primaryKeywords?: string; 
    targetAudience?: string; 
  } | null;
  onClearInitial?: () => void;
}

export function Generator({ initialData, onClearInitial }: GeneratorProps) {
  const [topic, setTopic] = useState(initialData?.topic || '');
  const [tone, setTone] = useState<Tone>('professional');
  const [optimization, setOptimization] = useState<Optimization>('balanced');
  const [showAdvanced, setShowAdvanced] = useState(!!(initialData?.primaryKeywords || initialData?.targetAudience));
  const [primaryKeywords, setPrimaryKeywords] = useState(initialData?.primaryKeywords || '');
  const [targetAudience, setTargetAudience] = useState(initialData?.targetAudience || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SEOResult | null>(initialData?.result || null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialData) {
      setTopic(initialData.topic);
      setResult(initialData.result);
      setPrimaryKeywords(initialData.primaryKeywords || '');
      setTargetAudience(initialData.targetAudience || '');
      setShowAdvanced(!!(initialData.primaryKeywords || initialData.targetAudience));
      if (onClearInitial) onClearInitial();
    }
  }, [initialData, onClearInitial]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    try {
      const data = await generateSEO(topic, tone, optimization, primaryKeywords, targetAudience);
      setResult(data);
    } catch (error) {
      console.error('Generation failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!result || !auth.currentUser) return;
    setSaving(true);
    try {
      await addDoc(collection(db, 'generations'), {
        userId: auth.currentUser.uid,
        topic,
        primaryKeywords: primaryKeywords || null,
        targetAudience: targetAudience || null,
        ...result,
        createdAt: new Date().toISOString(),
      });
      alert('Generation saved to history!');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'generations');
    } finally {
      setSaving(false);
    }
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="space-y-10">
      <form onSubmit={handleGenerate} className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-2xl shadow-black/[0.02] space-y-8">
        <div className="space-y-3">
          <div className="flex items-center justify-between px-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Video Topic or Keywords</label>
            <span className="text-[10px] font-bold text-gray-300 italic">AI will analyze this context</span>
          </div>
          <textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., How to bake a sourdough bread for beginners..."
            className="w-full h-32 p-6 bg-gray-50/50 border border-gray-100 rounded-[2rem] focus:ring-4 focus:ring-red-600/5 focus:bg-white focus:border-red-600 outline-none transition-all resize-none text-lg font-medium placeholder:text-gray-300"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 px-2">Tone of Voice</label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as Tone)}
              className="w-full p-4 bg-gray-50/50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-red-600/5 focus:bg-white focus:border-red-600 transition-all font-bold text-sm appearance-none cursor-pointer"
            >
              <option value="professional">Professional</option>
              <option value="casual">Casual</option>
              <option value="enthusiastic">Enthusiastic</option>
              <option value="educational">Educational</option>
              <option value="clickbait">Clickbait</option>
              <option value="witty">Witty</option>
              <option value="motivational">Motivational</option>
              <option value="storytelling">Storytelling</option>
            </select>
          </div>
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 px-2">Optimization Strategy</label>
            <select
              value={optimization}
              onChange={(e) => setOptimization(e.target.value as Optimization)}
              className="w-full p-4 bg-gray-50/50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-red-600/5 focus:bg-white focus:border-red-600 transition-all font-bold text-sm appearance-none cursor-pointer"
            >
              <option value="seo">Algorithm Optimized (SEO)</option>
              <option value="human">Human Optimized (Engagement)</option>
              <option value="balanced">Balanced</option>
            </select>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 hover:text-red-600 transition-colors px-2"
          >
            <Settings2 className="w-4 h-4" />
            Advanced Parameters
            {showAdvanced ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          {showAdvanced && (
            <div className="mt-6 p-8 bg-gray-50/50 rounded-[2rem] border border-gray-100 space-y-8 animate-in slide-in-from-top-4 duration-500 ease-out">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 px-2">Primary Keywords (Weighting)</label>
                <input
                  type="text"
                  value={primaryKeywords}
                  onChange={(e) => setPrimaryKeywords(e.target.value)}
                  placeholder="e.g., sourdough, fermentation, crusty bread"
                  className="w-full p-4 bg-white border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-red-600/5 focus:border-red-600 transition-all text-sm font-medium"
                />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 px-2">Target Audience</label>
                <input
                  type="text"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  placeholder="e.g., home bakers, foodies, beginners"
                  className="w-full p-4 bg-white border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-red-600/5 focus:border-red-600 transition-all text-sm font-medium"
                />
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading || !topic.trim()}
          className="w-full py-5 bg-red-600 text-white rounded-[2rem] font-black uppercase tracking-[0.2em] text-sm hover:bg-red-700 hover:shadow-2xl hover:shadow-red-600/20 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Optimizing...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 text-white" />
              Generate SEO Suite
            </>
          )}
        </button>
      </form>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-serif italic text-gray-900">Generated Results</h2>
              {auth.currentUser && (
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save to History
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-6">
              {/* Titles */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-2xl shadow-black/[0.02] space-y-6"
              >
                <div className="flex items-center justify-between px-2">
                  <h3 className="text-sm font-black uppercase tracking-[0.2em] text-red-600">Optimized Titles</h3>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">CTR Optimized</span>
                </div>
                <div className="space-y-3">
                  {result.titles.map((title, i) => (
                    <div key={i} className="group flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl border border-transparent hover:border-gray-200 hover:bg-white transition-all">
                      <span className="text-gray-800 font-bold text-sm leading-tight">{title}</span>
                      <button
                        onClick={() => copyToClipboard(title, `title-${i}`)}
                        className="p-2.5 text-gray-400 hover:text-black transition-colors bg-white rounded-xl shadow-sm border border-gray-100"
                      >
                        {copiedField === `title-${i}` ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Tags & Hashtags */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 }}
                  className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-2xl shadow-black/[0.02] space-y-6"
                >
                  <div className="flex items-center justify-between px-2">
                    <h3 className="text-sm font-black uppercase tracking-[0.2em] text-red-600">SEO Tags</h3>
                    <button
                      onClick={() => copyToClipboard(result.tags.join(', '), 'tags')}
                      className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 hover:text-red-600 flex items-center gap-2 transition-colors"
                    >
                      {copiedField === 'tags' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                      Copy All
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.tags.map((tag, i) => (
                      <span key={i} className="px-3 py-1.5 bg-gray-50 text-gray-600 text-[11px] font-bold rounded-xl border border-gray-100">
                        {tag}
                      </span>
                    ))}
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-2xl shadow-black/[0.02] space-y-6"
                >
                  <div className="flex items-center justify-between px-2">
                    <h3 className="text-sm font-black uppercase tracking-[0.2em] text-red-600">Hashtags</h3>
                    <button
                      onClick={() => copyToClipboard(result.hashtags.join(' '), 'hashtags')}
                      className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 hover:text-red-600 flex items-center gap-2 transition-colors"
                    >
                      {copiedField === 'hashtags' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                      Copy All
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.hashtags.map((tag, i) => (
                      <span key={i} className="px-3 py-1.5 bg-blue-50 text-blue-600 text-[11px] font-bold rounded-xl border border-blue-100">
                        {tag}
                      </span>
                    ))}
                  </div>
                </motion.div>
              </div>

              {/* Description */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-2xl shadow-black/[0.02] space-y-6"
              >
                <div className="flex items-center justify-between px-2">
                  <h3 className="text-sm font-black uppercase tracking-[0.2em] text-red-600">Video Description</h3>
                  <button
                    onClick={() => copyToClipboard(result.description, 'description')}
                    className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 hover:text-red-600 flex items-center gap-2 transition-colors"
                  >
                    {copiedField === 'description' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                    Copy Description
                  </button>
                </div>
                <div className="p-6 bg-gray-50/50 rounded-[2rem] border border-gray-100 text-sm text-gray-700 leading-relaxed font-medium whitespace-pre-wrap">
                  {result.description}
                </div>
              </motion.div>

              {/* Alternative Titles */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-red-600">Alternative Title Suggestions</h3>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400">Different angles</span>
                </div>
                <div className="space-y-3">
                  {result.alternativeTitles.map((title, i) => (
                    <div key={i} className="group flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-transparent hover:border-gray-200 transition-all">
                      <span className="text-gray-700 font-medium">{title}</span>
                      <button
                        onClick={() => copyToClipboard(title, `alt-title-${i}`)}
                        className="p-2 text-gray-400 hover:text-gray-900 transition-colors"
                      >
                        {copiedField === `alt-title-${i}` ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Title Analysis */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-red-600">Title Performance Analysis</h3>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-red-600">AI Scorecard</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {result.titleAnalysis.map((analysis, i) => (
                    <div key={i} className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <p className="text-sm font-bold text-gray-900 line-clamp-2">{analysis.title}</p>
                        <div className={cn(
                          "flex items-center justify-center w-10 h-10 rounded-full text-xs font-black border-2",
                          analysis.score >= 80 ? "bg-green-50 text-green-700 border-green-200" :
                          analysis.score >= 60 ? "bg-yellow-50 text-yellow-700 border-yellow-200" :
                          "bg-red-50 text-red-700 border-red-200"
                        )}>
                          {analysis.score}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <span className={cn(
                          "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
                          analysis.ctrPotential === 'High' ? "bg-green-100 text-green-700" :
                          analysis.ctrPotential === 'Medium' ? "bg-yellow-100 text-yellow-700" :
                          "bg-red-100 text-red-700"
                        )}>
                          CTR: {analysis.ctrPotential}
                        </span>
                        <span className={cn(
                          "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
                          analysis.keywordDensity === 'Optimal' ? "bg-blue-100 text-blue-700" :
                          "bg-gray-100 text-gray-700"
                        )}>
                          Keywords: {analysis.keywordDensity}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 font-medium leading-tight italic">
                        "{analysis.lengthFeedback}"
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
