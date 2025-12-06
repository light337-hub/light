import React, { useState } from 'react';
import { AppState, HistoricalEra, AnalysisResult } from './types';
import CameraCapture from './components/CameraCapture';
import ImageUploader from './components/ImageUploader';
import EraSelector from './components/EraSelector';
import { generateTimeTravelImage, editImageWithText, analyzeImage } from './services/geminiService';
import { Loader2, Wand2, Download, Search, RotateCcw, Edit, X, Aperture, Sparkles } from 'lucide-react';

const EXAMPLE_EDITS = [
  "Add a parrot on the shoulder",
  "Make it snowing",
  "Add cool sunglasses",
  "Turn day into night",
  "Add a vintage film grain",
  "Give them a wizard hat",
  "Add fireworks in the background",
  "Make it look like a oil painting"
];

export default function App() {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [selectedEra, setSelectedEra] = useState<HistoricalEra | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Edit Mode State
  const [isEditing, setIsEditing] = useState(false);
  const [editPrompt, setEditPrompt] = useState("");
  const [isProcessingEdit, setIsProcessingEdit] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Logo State
  const [logoError, setLogoError] = useState(false);

  const handleImageSelected = (base64: string) => {
    setOriginalImage(base64);
    setState(AppState.PREVIEW);
  };

  const handleEraSelected = async (era: HistoricalEra) => {
    if (!originalImage) return;
    
    setSelectedEra(era);
    setState(AppState.PROCESSING);
    setErrorMsg(null);
    setAnalysis(null);

    try {
      const resultImage = await generateTimeTravelImage(originalImage, era.prompt);
      setGeneratedImage(resultImage);
      setState(AppState.RESULT);
    } catch (err) {
      console.error(err);
      setErrorMsg("Time travel failed! The temporal vortex was unstable. Please try again.");
      setState(AppState.PREVIEW); // Go back to preview
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!generatedImage || !editPrompt.trim()) return;

    setIsProcessingEdit(true);
    setErrorMsg(null);
    try {
        const result = await editImageWithText(generatedImage, editPrompt);
        setGeneratedImage(result); // Update the current view with the edited version
        setEditPrompt("");
        setIsEditing(false);
    } catch (err) {
        console.error(err);
        setErrorMsg("Magic Edit failed. Please try a different prompt or check your connection.");
    } finally {
        setIsProcessingEdit(false);
    }
  };

  const handleAnalyze = async () => {
      if (!generatedImage) return;
      setIsAnalyzing(true);
      setErrorMsg(null);
      try {
          const result = await analyzeImage(generatedImage);
          setAnalysis(result);
      } catch (err) {
          console.error(err);
          setErrorMsg("Analysis failed. Please try again.");
      } finally {
          setIsAnalyzing(false);
      }
  };

  const handleRandomPrompt = () => {
    const random = EXAMPLE_EDITS[Math.floor(Math.random() * EXAMPLE_EDITS.length)];
    setEditPrompt(random);
  };

  const resetApp = () => {
    setState(AppState.IDLE);
    setOriginalImage(null);
    setGeneratedImage(null);
    setSelectedEra(null);
    setAnalysis(null);
    setErrorMsg(null);
    setEditPrompt("");
    setIsEditing(false);
  };

  const downloadImage = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = `ai-image-predict-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="min-h-screen bg-[#050B14] flex flex-col text-slate-200 selection:bg-cyan-500/30">
      
      {/* Header */}
      <header className="p-6 border-b border-white/5 bg-black/20 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={resetApp}>
            {logoError ? (
                <div className="w-8 h-8 bg-gradient-to-tr from-cyan-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-500/20">
                    <Aperture size={20} className="text-white" />
                </div>
            ) : (
                <img 
                    src="https://i.pinimg.com/originals/8e/4a/0f/8e4a0f4d360982565615705608681532.jpg"
                    alt="Logo"
                    className="w-8 h-8 rounded-lg object-cover border border-white/10"
                    onError={() => setLogoError(true)}
                    referrerPolicy="no-referrer"
                />
            )}
            <h1 className="text-2xl font-bold tracking-tight text-white">AI IMAGE <span className="text-cyan-400">PREDICT</span></h1>
          </div>
          {state !== AppState.IDLE && (
            <button 
              onClick={resetApp}
              className="text-sm font-medium text-slate-400 hover:text-white flex items-center gap-1"
            >
              <RotateCcw size={16} />
              Reset
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center p-4 md:p-8 w-full">
        
        {/* Error Message */}
        {errorMsg && (
          <div className="w-full max-w-md bg-red-500/10 border border-red-500/50 text-red-200 p-4 rounded-xl mb-6 text-center animate-fade-in">
            {errorMsg}
          </div>
        )}

        {/* State: IDLE */}
        {state === AppState.IDLE && (
            <div className="flex flex-col items-center justify-center flex-1 w-full animate-fade-in-up">
                <div className="text-center mb-12 max-w-2xl">
                    <h2 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
                        History Reimagined.
                    </h2>
                    <p className="text-lg md:text-xl text-slate-400">
                        Upload a photo or take a selfie to transport yourself to any era in history instantly using advanced AI.
                    </p>
                </div>
                <ImageUploader 
                    onImageSelected={handleImageSelected} 
                    onCameraRequested={() => setState(AppState.CAMERA)} 
                />
            </div>
        )}

        {/* State: CAMERA */}
        {state === AppState.CAMERA && (
            <div className="w-full max-w-4xl mx-auto h-[600px]">
                <CameraCapture 
                    onCapture={handleImageSelected}
                    onCancel={() => setState(AppState.IDLE)}
                />
            </div>
        )}

        {/* State: PREVIEW (Select Era) */}
        {state === AppState.PREVIEW && originalImage && (
            <div className="w-full flex flex-col items-center gap-8 animate-fade-in">
                <div className="flex flex-col items-center">
                    <div className="w-32 h-32 rounded-full border-4 border-cyan-500/30 overflow-hidden mb-4 shadow-[0_0_20px_rgba(34,211,238,0.2)]">
                        <img src={originalImage} alt="Original" className="w-full h-full object-cover" />
                    </div>
                    <p className="text-slate-400 text-sm">Subject Identified</p>
                </div>
                <EraSelector onSelect={handleEraSelected} selectedEraId={selectedEra?.id} />
            </div>
        )}

        {/* State: PROCESSING */}
        {state === AppState.PROCESSING && (
            <div className="flex-1 flex flex-col items-center justify-center text-center animate-pulse">
                <div className="relative">
                    <div className="w-24 h-24 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center text-cyan-500">
                        <Loader2 size={32} className="animate-spin" />
                    </div>
                </div>
                <h3 className="mt-8 text-2xl font-bold text-white">Traveling through time...</h3>
                <p className="mt-2 text-slate-400">Calibrating flux capacitor for {selectedEra?.name}</p>
            </div>
        )}

        {/* State: RESULT */}
        {state === AppState.RESULT && generatedImage && (
            <div className="w-full max-w-6xl flex flex-col items-center animate-fade-in gap-8">
                
                <div className="flex flex-col md:flex-row gap-8 w-full justify-center items-start">
                    
                    {/* Image Area */}
                    <div className="relative w-full max-w-xl group">
                         <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-1000"></div>
                        <img 
                            src={generatedImage} 
                            alt="Time Travel Result" 
                            className="relative w-full h-auto rounded-xl shadow-2xl border border-white/10" 
                        />
                        
                        {/* Overlay Controls */}
                        <div className="absolute top-4 right-4 flex flex-col gap-2">
                            <button 
                                onClick={downloadImage}
                                className="bg-black/50 hover:bg-black/80 backdrop-blur-md p-2 rounded-lg text-white border border-white/10 transition-colors"
                                title="Download"
                            >
                                <Download size={20} />
                            </button>
                        </div>
                    </div>

                    {/* Controls & Analysis Area */}
                    <div className="w-full max-w-md flex flex-col gap-6">
                        
                        <div className="bg-slate-900/50 border border-white/5 rounded-2xl p-6">
                            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                                {selectedEra?.icon} {selectedEra?.name}
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                <button 
                                    onClick={() => setState(AppState.PREVIEW)}
                                    className="flex-1 bg-slate-800 hover:bg-slate-700 py-3 rounded-lg text-sm font-medium transition-colors border border-white/5"
                                >
                                    Try Another Era
                                </button>
                                <button 
                                    onClick={handleAnalyze}
                                    disabled={isAnalyzing}
                                    className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 py-3 rounded-lg text-sm font-medium transition-colors text-white flex items-center justify-center gap-2"
                                >
                                    {isAnalyzing ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
                                    Analyze Scene
                                </button>
                            </div>
                        </div>

                         {/* Image Editor Section (Banana Nano Feature) */}
                         <div className="bg-slate-900/50 border border-white/5 rounded-2xl p-6">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-3">
                                <Wand2 size={18} className="text-purple-400" />
                                Magic Edit
                            </h3>
                            
                            {!isEditing ? (
                                <button 
                                    onClick={() => setIsEditing(true)}
                                    className="w-full py-3 border border-dashed border-purple-500/30 rounded-lg text-purple-300 hover:bg-purple-500/10 hover:border-purple-500/50 transition-all flex items-center justify-center gap-2 text-sm"
                                >
                                    <Edit size={16} />
                                    Type custom prompt...
                                </button>
                            ) : (
                                <form onSubmit={handleEditSubmit} className="flex flex-col gap-3">
                                    <textarea
                                        value={editPrompt}
                                        onChange={(e) => setEditPrompt(e.target.value)}
                                        placeholder="Describe your edit (e.g., 'Add a neon sign', 'Make it rainy')..."
                                        className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-sm focus:outline-none focus:border-purple-500 text-white placeholder-slate-500 resize-none h-24"
                                    />
                                    
                                    {/* Suggestions */}
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={handleRandomPrompt}
                                            className="px-2 py-1 rounded bg-gradient-to-r from-purple-500/20 to-cyan-500/20 text-xs text-white border border-white/10 hover:border-white/30 flex items-center gap-1 transition-all"
                                        >
                                           <Sparkles size={12} className="text-yellow-300" /> 
                                           Random Idea
                                        </button>
                                        {EXAMPLE_EDITS.slice(0, 3).map((prompt, i) => (
                                            <button
                                                key={i}
                                                type="button"
                                                onClick={() => setEditPrompt(prompt)}
                                                className="px-2 py-1 rounded bg-slate-800 text-xs text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
                                            >
                                                {prompt}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="flex gap-2 mt-2">
                                        <button 
                                            type="button" 
                                            onClick={() => { setIsEditing(false); setEditPrompt(""); }}
                                            className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-sm"
                                        >
                                            Cancel
                                        </button>
                                        <button 
                                            type="submit" 
                                            disabled={!editPrompt.trim() || isProcessingEdit}
                                            className="flex-1 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                                        >
                                            {isProcessingEdit ? <Loader2 size={16} className="animate-spin" /> : "Apply Edit"}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>

                        {/* Analysis Result Display */}
                        {analysis && (
                            <div className="bg-gradient-to-b from-slate-800 to-slate-900 border border-white/10 rounded-2xl p-6 animate-fade-in-up">
                                <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-4">
                                    <h4 className="font-bold text-cyan-400 flex items-center gap-2">
                                        <Search size={16} /> Analysis Report
                                    </h4>
                                    <button onClick={() => setAnalysis(null)} className="text-slate-500 hover:text-white">
                                        <X size={16} />
                                    </button>
                                </div>
                                <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
                                    <div>
                                        <span className="text-slate-500 text-xs uppercase tracking-wider block mb-1">Visual Description</span>
                                        <p>{analysis.description}</p>
                                    </div>
                                    <div>
                                        <span className="text-slate-500 text-xs uppercase tracking-wider block mb-1">Historical Context</span>
                                        <p>{analysis.historicalContext}</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        )}
      </main>
    </div>
  );
}