import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Upload,
  Search,
  FileText,
  Brain,
  TrendingUp,
  AlertTriangle,
  History,
  Loader2,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Database,
  BarChart3,
  ShieldCheck,
  CreditCard,
  Layers,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE_URL = 'http://localhost:8000';

function App() {
  const [file, setFile] = useState(null);
  const [query, setQuery] = useState("Perform a comprehensive analysis focusing on revenue trends, debt levels, and overall financial stability.");
  const [loading, setLoading] = useState(false);
  const [analysisId, setAnalysisId] = useState(null);
  const [currentAnalysis, setCurrentAnalysis] = useState(null);
  const [history, setHistory] = useState([]);
  const [polling, setPolling] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    let interval;
    if (polling && analysisId) {
      interval = setInterval(async () => {
        try {
          const response = await axios.get(`${API_BASE_URL}/results/${analysisId}`);
          if (response.data.status === 'completed' || response.data.status === 'failed') {
            setPolling(false);
            setCurrentAnalysis(response.data);
            fetchHistory();
            setLoading(false);
          }
        } catch (error) {
          console.error("Polling error:", error);
          setPolling(false);
          setLoading(false);
        }
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [polling, analysisId]);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/results`);
      setHistory(response.data);
    } catch (error) {
      console.error("History fetch error:", error);
    }
  };

  const onDrop = (acceptedFiles) => {
    setFile(acceptedFiles[0]);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false
  });

  const handleAnalyze = async () => {
    if (!file) return;

    setLoading(true);
    setCurrentAnalysis(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('query', query);

    try {
      const response = await axios.post(`${API_BASE_URL}/analyze`, formData);
      setAnalysisId(response.data.id);
      setPolling(true);
    } catch (error) {
      console.error("Analysis error:", error);
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="text-emerald-400" size={18} />;
      case 'processing': return <Loader2 className="animate-spin text-indigo-400" size={18} />;
      case 'failed': return <XCircle className="text-rose-400" size={18} />;
      default: return <History className="text-slate-500" size={18} />;
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center selection:bg-indigo-500/30">
      {/* Decorative Background Mesh */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 rounded-full blur-[120px] animate-mesh" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[120px] animate-mesh" style={{ animationDelay: '-10s' }} />
      </div>

      {/* Navigation */}
      <nav className="w-full max-w-7xl px-6 py-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl premium-gradient shadow-lg shadow-indigo-500/20">
            <BarChart3 size={24} className="text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">
            Fin<span className="text-indigo-400">Sphere</span> AI
          </span>
        </div>
        <div className="flex items-center gap-6 text-sm font-medium text-slate-400">
          <a href="#" className="hover:text-white transition-colors">Documentation</a>
          <a href="#" className="hover:text-white transition-colors">Enterprise</a>
          <button className="px-5 py-2.5 rounded-xl border border-white/10 glass-hover text-white text-sm font-semibold">
            API Access
          </button>
        </div>
      </nav>

      <main className="w-full max-w-7xl px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 pb-20 mt-8">
        {/* Left Column: Input & Controls */}
        <div className="lg:col-span-4 space-y-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass p-8"
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                <Upload size={20} />
              </div>
              <h2 className="text-xl font-bold text-white">Source Data</h2>
            </div>

            <div className="space-y-6">
              <div
                {...getRootProps()}
                className={`group relative overflow-hidden border-2 border-dashed rounded-2xl p-10 text-center transition-all cursor-pointer
                  ${isDragActive ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-800 hover:border-slate-600 hover:bg-white/5'}`}
              >
                <input {...getInputProps()} />
                <AnimatePresence mode="wait">
                  {file ? (
                    <motion.div
                      key="file"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex flex-col items-center gap-3"
                    >
                      <div className="p-4 rounded-full bg-emerald-500/10 text-emerald-400">
                        <FileText size={40} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white truncate max-w-[200px]">{file.name}</p>
                        <p className="text-xs text-slate-500 mt-1">Ready for processing</p>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="placeholder"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-center gap-4"
                    >
                      <div className="p-4 rounded-full bg-slate-800 text-slate-500 group-hover:bg-indigo-500/10 group-hover:text-indigo-400 transition-colors">
                        <Upload size={32} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-300">Drop financial reports here</p>
                        <p className="text-xs text-slate-500 mt-1">Supports PDF up to 50MB</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Analysis Goal</label>
                  <Sparkles size={14} className="text-indigo-400" />
                </div>
                <textarea
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="input-field h-32 resize-none"
                  placeholder="E.g. Identify key risk factors and competitive advantages mentioned in the MDA section..."
                />
              </div>

              <button
                onClick={handleAnalyze}
                disabled={!file || loading}
                className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all duration-300
                  ${!file || loading ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'premium-gradient text-white shadow-[0_10px_30px_rgba(99,102,241,0.3)] hover:translate-y-[-2px] hover:shadow-[0_15px_35px_rgba(99,102,241,0.4)] active:scale-95'}`}
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    <span>Processing Engine...</span>
                  </>
                ) : (
                  <>
                    <Brain size={20} />
                    <span>Run Multi-Agent Analysis</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>

          {/* History Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="glass p-8"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                  <History size={20} />
                </div>
                <h2 className="text-xl font-bold text-white">Recent Work</h2>
              </div>
              <span className="text-xs font-semibold text-slate-500 bg-slate-800 px-2 py-1 rounded-md">
                {history.length}
              </span>
            </div>

            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {history.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-sm text-slate-500">No previous analyses yet.</p>
                </div>
              ) : (
                history.map((record) => (
                  <motion.div
                    key={record.id}
                    layoutId={record.id}
                    onClick={() => setCurrentAnalysis(record)}
                    className={`group p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between
                      ${currentAnalysis?.id === record.id
                        ? 'bg-indigo-500/10 border-indigo-500/30'
                        : 'bg-white/5 border-transparent hover:border-white/10 hover:bg-white/10'}`}
                  >
                    <div className="flex-1 truncate mr-4">
                      <p className={`text-sm font-semibold truncate transition-colors ${currentAnalysis?.id === record.id ? 'text-white' : 'text-slate-300 group-hover:text-white'}`}>
                        {record.filename}
                      </p>
                      <div className="flex items-center gap-3 mt-1">
                        <p className="text-[10px] text-slate-500 flex items-center gap-1 font-mono">
                          {new Date(record.created_at).toLocaleDateString()}
                        </p>
                        <span className="w-1 h-1 rounded-full bg-slate-700" />
                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">
                          {record.status}
                        </p>
                      </div>
                    </div>
                    {getStatusIcon(record.status)}
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-8 flex flex-col h-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass flex-1 flex flex-col min-h-[700px] overflow-hidden"
          >
            {/* Toolbar */}
            <div className="p-6 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                  <Database size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white leading-none">Intelligence Workspace</h2>
                  <p className="text-xs text-slate-500 mt-1">Advanced Reasoning Protocol v2.4</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {currentAnalysis && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.1em] border
                      ${currentAnalysis.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                        currentAnalysis.status === 'processing' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20 animate-pulse' :
                          'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}
                  >
                    {currentAnalysis.status}
                  </motion.span>
                )}
                <div className="h-4 w-px bg-white/10 mx-1" />
                <button className="p-2 rounded-lg glass-hover text-slate-400 hover:text-white transition-colors">
                  <ExternalLink size={18} />
                </button>
              </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
              {!currentAnalysis && !loading ? (
                <div className="h-full flex flex-col items-center justify-center text-center max-w-sm mx-auto space-y-8 py-20">
                  <div className="relative">
                    <div className="absolute inset-0 bg-indigo-500/20 blur-[60px] rounded-full animate-pulse" />
                    <div className="relative p-10 rounded-3xl bg-slate-900 border border-slate-800">
                      <Layers size={80} className="text-indigo-400 opacity-20" />
                      <Brain size={48} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-400" />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-2xl font-bold text-white">System Standby</h3>
                    <p className="text-slate-400 leading-relaxed">
                      Upload a financial document and define your objective to initiate the multi-agent neural chain.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 w-full pt-4">
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-left">
                      <ShieldCheck size={20} className="text-indigo-400 mb-2" />
                      <p className="text-xs font-bold text-white">Compliance</p>
                      <p className="text-[10px] text-slate-500">Automated audit trails</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-left">
                      <TrendingUp size={20} className="text-purple-400 mb-2" />
                      <p className="text-xs font-bold text-white">Forecasting</p>
                      <p className="text-[10px] text-slate-500">Trend extrapolation</p>
                    </div>
                  </div>
                </div>
              ) : loading && !currentAnalysis ? (
                <div className="h-full flex flex-col items-center justify-center py-20">
                  <div className="relative mb-12">
                    <div className="w-32 h-32 rounded-full border-[3px] border-indigo-500/10 border-t-indigo-500 animate-[spin_1.5s_linear_infinite]" />
                    <div className="w-24 h-24 absolute top-4 left-4 rounded-full border-[3px] border-purple-500/10 border-b-purple-500 animate-[spin_2s_linear_infinite_reverse]" />
                    <Brain className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white" size={40} />
                  </div>
                  <div className="text-center space-y-6 max-w-md">
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold text-white tracking-tight">Neural Chain Active</h3>
                      <p className="text-slate-400 text-sm">Agents are decomposing the data structures and simulating market scenarios.</p>
                    </div>

                    {/* Progress indicator */}
                    <div className="flex justify-center gap-2">
                      {[1, 2, 3, 4].map((i) => (
                        <motion.div
                          key={i}
                          animate={{
                            height: [8, 24, 8],
                            opacity: [0.3, 1, 0.3]
                          }}
                          transition={{
                            duration: 1.2,
                            repeat: Infinity,
                            delay: i * 0.15
                          }}
                          className="w-1.5 bg-indigo-500 rounded-full"
                        />
                      ))}
                    </div>

                    <div className="pt-8 grid grid-cols-4 gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500">
                      <span className="text-indigo-400">Verify</span>
                      <span>Analyze</span>
                      <span>Advise</span>
                      <span>Assess</span>
                    </div>
                  </div>
                </div>
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentAnalysis?.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-8"
                  >
                    <div className="p-6 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity">
                        <Sparkles size={80} />
                      </div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="w-2 h-2 rounded-full bg-indigo-500" />
                        <p className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">Target Objective</p>
                      </div>
                      <p className="text-slate-200 text-lg font-medium leading-relaxed italic">
                        "{currentAnalysis.query}"
                      </p>
                    </div>

                    {currentAnalysis.status === 'failed' ? (
                      <div className="p-10 rounded-3xl bg-rose-500/5 border border-rose-500/20 text-rose-400 flex flex-col items-center text-center gap-6">
                        <div className="p-6 rounded-full bg-rose-500/10">
                          <AlertTriangle size={48} />
                        </div>
                        <div className="space-y-2">
                          <p className="text-xl font-bold">Inference Error</p>
                          <p className="text-slate-400 text-sm max-w-sm">{currentAnalysis.result}</p>
                        </div>
                        <button
                          onClick={handleAnalyze}
                          className="px-6 py-2.5 rounded-xl bg-rose-500 text-white font-bold text-sm"
                        >
                          Retry Protocol
                        </button>
                      </div>
                    ) : (
                      <div className="relative">
                        <ReactMarkdown className="markdown-content">
                          {currentAnalysis.result || "Awaiting neural output..."}
                        </ReactMarkdown>

                        {/* Footer signature */}
                        <div className="mt-20 pt-8 border-t border-white/5 flex justify-between items-center text-slate-600">
                          <div className="flex items-center gap-2">
                            <ShieldCheck size={14} />
                            <span className="text-[10px] font-bold uppercase tracking-widest">Verified by FinSphere AI</span>
                          </div>
                          <p className="text-[10px] font-mono">HASH_{currentAnalysis.id.split('-')[0].toUpperCase()}</p>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>
          </motion.div>
        </div>
      </main>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </div>
  );
}

export default App;
