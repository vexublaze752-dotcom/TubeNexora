import { useEffect, useState } from 'react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import { GenerationRecord } from '../types';
import { Copy, Check, Youtube, ArrowLeft, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

interface SharedViewProps {
  id: string;
  onClose: () => void;
}

export function SharedView({ id, onClose }: SharedViewProps) {
  const [generation, setGeneration] = useState<GenerationRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    const fetchShared = async () => {
      try {
        const docRef = doc(db, 'generations', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as GenerationRecord;
          if (data.isShared) {
            setGeneration({ id: docSnap.id, ...data });
          }
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `generations/${id}`);
      } finally {
        setLoading(false);
      }
    };
    fetchShared();
  }, [id]);

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-24 space-y-4">
      <Loader2 className="w-8 h-8 animate-spin text-gray-900" />
      <p className="text-gray-500 font-medium">Loading shared SEO content...</p>
    </div>
  );

  if (!generation) return (
    <div className="text-center py-24 space-y-6">
      <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mx-auto">
        <Youtube className="w-8 h-8 text-white" />
      </div>
      <div className="space-y-2">
        <h2 className="text-2xl font-black tracking-tighter">LINK EXPIRED OR PRIVATE</h2>
        <p className="text-gray-500">This generation is no longer shared or does not exist.</p>
      </div>
      <button
        onClick={onClose}
        className="px-6 py-2 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-600/20"
      >
        Go Back Home
      </button>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="space-y-8"
    >
      <div className="flex items-center justify-between">
        <button
          onClick={onClose}
          className="flex items-center gap-2 text-gray-500 hover:text-red-600 transition-colors font-bold text-sm uppercase tracking-widest"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Generator
        </button>
        <span className="text-[10px] font-bold uppercase tracking-widest text-red-600 bg-red-50 px-3 py-1 rounded-full border border-red-100">
          Shared Content
        </span>
      </div>

      <div className="space-y-2">
        <h1 className="text-4xl font-black tracking-tighter text-gray-900">{generation.topic}</h1>
        <p className="text-gray-500 font-medium">Shared AI-optimized SEO results</p>
      </div>

      {(generation.primaryKeywords || generation.targetAudience) && (
        <div className="flex flex-wrap gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
          {generation.primaryKeywords && (
            <div className="space-y-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Target Keywords</p>
              <p className="text-xs font-bold text-gray-700">{generation.primaryKeywords}</p>
            </div>
          )}
          {generation.targetAudience && (
            <div className="space-y-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Target Audience</p>
              <p className="text-xs font-bold text-gray-700">{generation.targetAudience}</p>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        {/* Titles */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <h3 className="font-bold text-red-600 uppercase tracking-widest text-xs">Optimized Titles</h3>
          <div className="space-y-3">
            {generation.titles.map((title, i) => (
              <div key={i} className="group flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-transparent hover:border-gray-200 transition-all">
                <span className="text-gray-700 font-medium">{title}</span>
                <button
                  onClick={() => copyToClipboard(title, `title-${i}`)}
                  className="p-2 text-gray-400 hover:text-gray-900 transition-colors"
                >
                  {copiedField === `title-${i}` ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Tags & Hashtags */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <h3 className="font-bold text-red-600 uppercase tracking-widest text-xs">SEO Tags</h3>
            <div className="flex flex-wrap gap-2">
              {generation.tags.map((tag, i) => (
                <span key={i} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md border border-gray-200">
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <h3 className="font-bold text-red-600 uppercase tracking-widest text-xs">Hashtags</h3>
            <div className="flex flex-wrap gap-2">
              {generation.hashtags.map((tag, i) => (
                <span key={i} className="px-2 py-1 bg-red-50 text-red-600 text-xs font-medium rounded-md border border-red-100">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-red-600 uppercase tracking-widest text-xs">Video Description</h3>
            <button
              onClick={() => copyToClipboard(generation.description, 'description')}
              className="flex items-center gap-2 px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-600/10"
            >
              {copiedField === 'description' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              Copy Description
            </button>
          </div>
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 text-gray-700 whitespace-pre-wrap text-sm leading-relaxed font-sans">
            {generation.description}
          </div>
        </div>

        {/* Alternative Titles */}
        {generation.alternativeTitles && generation.alternativeTitles.length > 0 && (
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <h3 className="font-bold text-red-600 uppercase tracking-widest text-xs">Alternative Title Suggestions</h3>
            <div className="space-y-3">
              {generation.alternativeTitles.map((title, i) => (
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
          </div>
        )}

        {/* Title Analysis */}
        {generation.titleAnalysis && generation.titleAnalysis.length > 0 && (
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
            <h3 className="font-bold text-red-600 uppercase tracking-widest text-xs">Title Performance Analysis</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {generation.titleAnalysis.map((analysis, i) => (
                <div key={i} className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-sm font-bold text-gray-900 line-clamp-2">{analysis.title}</p>
                    <div className="flex items-center justify-center w-10 h-10 rounded-full text-xs font-black border-2 bg-gray-50 text-gray-700 border-gray-200">
                      {analysis.score}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-700">
                      CTR: {analysis.ctrPotential}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-700">
                      Keywords: {analysis.keywordDensity}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 font-medium leading-tight italic">
                    "{analysis.lengthFeedback}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
