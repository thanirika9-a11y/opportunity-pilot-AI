import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, AlertTriangle, Sparkles, Loader2, Briefcase, ExternalLink } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Link } from 'react-router-dom';

const ResumeAnalyzer = () => {
  const [file, setFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setAnalysisResult(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    
    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      const formData = new FormData();
      formData.append('resume', file);

      const response = await fetch('http://localhost:5000/api/ai/resume-analyze', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Failed to analyze');
      
      const data = await response.json();
      setAnalysisResult(data);
    } catch (error) {
      console.error(error);
      alert('Error analyzing resume. Make sure backend is running.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center">
          <Sparkles className="w-6 h-6 mr-2 text-violet-600" />
          AI Resume Analyzer
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Upload your resume to get instant feedback and see how well you match with top opportunities.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Upload Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 flex flex-col h-full">
          <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer relative p-12 text-center"
               onClick={() => document.getElementById('resume-upload').click()}
          >
            <input 
              type="file" 
              id="resume-upload" 
              className="hidden" 
              accept=".pdf,.doc,.docx"
              onChange={handleFileChange}
            />
            
            {file ? (
              <>
                <div className="w-16 h-16 bg-violet-100 rounded-2xl flex items-center justify-center mb-4">
                  <FileText className="w-8 h-8 text-violet-600" />
                </div>
                <h3 className="font-medium text-slate-900 mb-1">{file.name}</h3>
                <p className="text-xs text-slate-500 mb-6">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); setFile(null); setAnalysisResult(null); }}>
                  Remove
                </Button>
              </>
            ) : (
              <>
                <Upload className="w-12 h-12 text-slate-400 mb-4" />
                <h3 className="font-medium text-slate-900 mb-1">Click to upload your resume</h3>
                <p className="text-xs text-slate-500">PDF, DOC, DOCX (Max 5MB)</p>
              </>
            )}
          </div>
          
          <Button 
            className="w-full mt-6" 
            disabled={!file} 
            isLoading={isAnalyzing}
            onClick={handleAnalyze}
          >
            {isAnalyzing ? 'Analyzing with AI...' : 'Analyze Resume'}
          </Button>
        </div>

        {/* Results Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 lg:p-8 flex flex-col min-h-[400px]">
          {!analysisResult && !isAnalyzing && (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-400">
              <Sparkles className="w-12 h-12 mb-4 opacity-50" />
              <p>Upload a resume and click analyze to see your AI-generated insights here.</p>
            </div>
          )}
          
          {isAnalyzing && (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <Loader2 className="w-10 h-10 animate-spin text-violet-600 mb-4" />
              <h3 className="font-medium text-slate-900">AI is reading your resume...</h3>
              <p className="text-sm text-slate-500 mt-2">Checking formatting, keywords, and impact.</p>
            </div>
          )}

          {analysisResult && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between pb-6 border-b border-slate-100">
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">Overall Score</h3>
                  <p className="text-sm text-slate-500">Based on industry standards</p>
                </div>
                <div className="w-16 h-16 rounded-full border-4 border-amber-400 flex items-center justify-center text-2xl font-bold text-slate-900">
                  {analysisResult.score}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-semibold text-emerald-600 flex items-center mb-3">
                    <CheckCircle className="w-4 h-4 mr-1.5" /> Strengths
                  </h4>
                  <ul className="space-y-2">
                    {analysisResult.strengths.map((s, i) => (
                      <li key={i} className="text-sm text-slate-700 bg-emerald-50 px-3 py-2 rounded-lg">{s}</li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h4 className="text-sm font-semibold text-amber-600 flex items-center mb-3">
                    <AlertTriangle className="w-4 h-4 mr-1.5" /> Areas to Improve
                  </h4>
                  <ul className="space-y-2">
                    {analysisResult.weaknesses.map((w, i) => (
                      <li key={i} className="text-sm text-slate-700 bg-amber-50 px-3 py-2 rounded-lg">{w}</li>
                    ))}
                  </ul>
                </div>
              </div>
              
              <div className="pt-4">
                <h4 className="text-sm font-semibold text-slate-700 mb-3">Keyword Analysis</h4>
                <div className="space-y-3">
                  <div>
                    <span className="text-xs font-medium text-slate-500 block mb-1.5">Found:</span>
                    <div className="flex flex-wrap gap-2">
                      {analysisResult.keywordsFound.map((k, i) => (
                        <span key={i} className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-xs">{k}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-slate-500 block mb-1.5">Missing (Suggested):</span>
                    <div className="flex flex-wrap gap-2">
                      {analysisResult.missingKeywords.map((k, i) => (
                        <span key={i} className="px-2 py-1 bg-red-50 border border-red-100 text-red-600 rounded text-xs">{k}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Opportunity Suggestions Section */}
              <div className="pt-6 border-t border-slate-100 space-y-4">
                <h4 className="text-sm font-semibold text-slate-800 flex items-center">
                  <Briefcase className="w-4 h-4 mr-1.5 text-violet-600" />
                  Recommended Opportunities (AI Matched)
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Internship Card */}
                  <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-violet-600 uppercase tracking-wider bg-violet-50 px-2 py-0.5 rounded-full">
                        Internship
                      </span>
                      <h5 className="font-semibold text-slate-800 text-sm mt-2">Frontend Developer Intern</h5>
                      <p className="text-[11px] text-slate-500 mt-1">Requires: React, JavaScript, HTML/CSS</p>
                    </div>
                    <Link 
                      to={`/student/explore?search=Frontend`} 
                      className="text-xs font-semibold text-violet-600 hover:text-violet-700 flex items-center mt-3"
                    >
                      Apply / View Opportunity <ExternalLink className="w-3 h-3 ml-1" />
                    </Link>
                  </div>

                  {/* Hackathon Card */}
                  <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider bg-emerald-50 px-2 py-0.5 rounded-full">
                        Hackathon
                      </span>
                      <h5 className="font-semibold text-slate-800 text-sm mt-2">Global AI Buildathon 2025</h5>
                      <p className="text-[11px] text-slate-500 mt-1">Requires: Node.js, Firebase, Git</p>
                    </div>
                    <Link 
                      to={`/student/explore?category=hackathon`} 
                      className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center mt-3"
                    >
                      Register / View Challenge <ExternalLink className="w-3 h-3 ml-1" />
                    </Link>
                  </div>
                </div>

                <div className="pt-2 text-center">
                  <Link to="/student/explore">
                    <Button variant="outline" className="w-full text-xs font-medium">
                      Explore All Active Opportunities
                    </Button>
                  </Link>
                </div>
              </div>
              
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeAnalyzer;
