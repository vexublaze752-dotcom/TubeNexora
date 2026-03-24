import { useState, useRef } from 'react';
import { analyzeThumbnail } from '../geminiService';
import { ThumbnailAnalysis } from '../types';
import { Upload, Image as ImageIcon, Loader2, CheckCircle2, AlertCircle, Sparkles, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export function ThumbnailAnalyzer() {
  const [image, setImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ThumbnailAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) {
        setError("Image size must be less than 4MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        setImage(reader.result as string);
        setMimeType(file.type);
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    setError(null);
    try {
      const base64Data = image.split(',')[1];
      const data = await analyzeThumbnail(base64Data, mimeType);
      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Failed to analyze thumbnail. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-12 max-w-4xl mx-auto">
      <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-2xl shadow-black/[0.02] space-y-10">
        <div className="space-y-4 text-center">
          <h2 className="text-3xl font-black tracking-tighter text-gray-900 uppercase">Thumbnail Intelligence</h2>
          <p className="text-gray-400 font-bold text-sm max-w-md mx-auto">Upload your visual assets for deep neural analysis and conversion optimization tips.</p>
        </div>

        <div 
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "relative group cursor-pointer border-2 border-dashed rounded-[2.5rem] transition-all duration-500 flex flex-col items-center justify-center p-16 overflow-hidden",
            image ? "border-red-600 bg-red-50/30" : "border-gray-100 hover:border-red-600 hover:bg-red-50/30 bg-white"
          )}
        >
          {image ? (
            <div className="relative w-full aspect-video rounded-3xl overflow-hidden shadow-2xl shadow-red-600/10">
              <img src={image} alt="Thumbnail preview" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-red-600/60 opacity-0 group-hover:opacity-100 transition-all duration-500 flex items-center justify-center backdrop-blur-sm">
                <p className="text-white font-black text-xs uppercase tracking-[0.2em] bg-white/10 px-6 py-3 rounded-full border border-white/20">Replace Asset</p>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-6">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto group-hover:scale-110 group-hover:bg-red-600 transition-all duration-500">
                <Upload className="w-8 h-8 text-gray-400 group-hover:text-white transition-colors" />
              </div>
              <div className="space-y-2">
                <p className="text-xs font-black text-gray-900 uppercase tracking-[0.2em]">Drop Visual Asset</p>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">PNG, JPG • MAX 4MB</p>
              </div>
            </div>
          )}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />
        </div>

        {error && (
          <div className="flex items-center gap-4 p-5 bg-red-50 text-red-700 rounded-3xl border border-red-100 text-[11px] font-black uppercase tracking-widest">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            {error}
          </div>
        )}

        <button
          onClick={handleAnalyze}
          disabled={!image || loading}
          className="w-full py-6 bg-red-600 text-white rounded-[2.5rem] font-black uppercase tracking-[0.2em] text-sm flex items-center justify-center gap-4 hover:bg-red-700 hover:shadow-2xl hover:shadow-red-600/20 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Processing Visuals...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 text-white" />
              Analyze Thumbnail
            </>
          )}
        </button>
      </div>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between px-4">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-red-600">Neural Analysis Report</h3>
              <div className={cn(
                "flex items-center justify-center w-20 h-20 rounded-full text-xl font-black border-8 shadow-2xl shadow-red-600/5",
                result.score >= 80 ? "bg-green-50 text-green-700 border-green-100" :
                result.score >= 60 ? "bg-yellow-50 text-yellow-700 border-yellow-100" :
                "bg-red-50 text-red-700 border-red-100"
              )}>
                {result.score}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-2xl shadow-black/[0.02] space-y-10">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 px-2">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Visual Clarity</h4>
                  </div>
                  <p className="text-sm text-gray-800 font-bold leading-relaxed px-2">{result.visualClarity}</p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3 px-2">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Text Readability</h4>
                  </div>
                  <p className="text-sm text-gray-800 font-bold leading-relaxed px-2">{result.textReadability}</p>
                </div>
              </div>

              <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-2xl shadow-black/[0.02] space-y-10">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 px-2">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Emotional Hook</h4>
                  </div>
                  <p className="text-sm text-gray-800 font-bold leading-relaxed px-2">{result.emotionalHook}</p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3 px-2">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Color Contrast</h4>
                  </div>
                  <p className="text-sm text-gray-800 font-bold leading-relaxed px-2">{result.colorContrast}</p>
                </div>
              </div>
            </div>

            <div className="bg-[#0A0A0A] p-10 rounded-[3rem] text-white space-y-8 shadow-2xl shadow-red-600/10">
              <div className="flex items-center gap-4 px-2">
                <Sparkles className="w-6 h-6 text-red-500" />
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Strategic Optimization Plan</h4>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {result.suggestions.map((suggestion, i) => (
                  <div key={i} className="flex items-start gap-6 p-6 bg-white/5 rounded-[2rem] border border-white/10 hover:bg-white/10 transition-colors">
                    <div className="w-8 h-8 bg-red-600/20 text-red-500 rounded-full flex items-center justify-center flex-shrink-0 text-[10px] font-black">
                      {i + 1}
                    </div>
                    <p className="text-sm font-bold text-gray-200 leading-relaxed">{suggestion}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-2xl shadow-black/[0.02] text-center">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4">Neural Verdict</h4>
              <p className="text-gray-900 font-black text-xl italic tracking-tight">"{result.overallFeedback}"</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
