import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Target, Zap, ShieldCheck } from 'lucide-react';
import { Button } from '../../components/common/Button';

const Landing = () => {
  return (
    <div className="min-h-screen bg-slate-50 selection:bg-violet-200">
      
      {/* Navbar */}
      <nav className="absolute top-0 left-0 right-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-24 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-tr from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center font-bold text-white shadow-lg">OP</div>
            <span className="text-xl font-bold tracking-tight text-slate-900">OpportunityPilot AI</span>
          </div>
          <div className="flex items-center space-x-6">
            <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-violet-600 transition-colors">Sign in</Link>
            <Link to="/signup">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        
        {/* Background elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none">
          <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[60%] bg-violet-400 rounded-full mix-blend-multiply filter blur-[120px] opacity-30 animate-blob"></div>
          <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[60%] bg-indigo-400 rounded-full mix-blend-multiply filter blur-[120px] opacity-30 animate-blob animation-delay-2000"></div>
          <div className="absolute top-[20%] left-[20%] w-[40%] h-[50%] bg-blue-400 rounded-full mix-blend-multiply filter blur-[120px] opacity-30 animate-blob animation-delay-4000"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-6 text-center z-10">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-violet-100 text-violet-700 text-sm font-medium mb-8 shadow-sm border border-violet-200/50">
            <Sparkles className="w-4 h-4 mr-2" />
            Powered by Advanced AI Matchmaking
          </div>
          
          <h1 className="text-5xl lg:text-7xl font-extrabold text-slate-900 tracking-tight leading-[1.1] mb-8">
            Your Personal AI Agent for <br className="hidden lg:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600">
              Opportunities
            </span>
          </h1>
          
          <p className="text-lg lg:text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Stop searching manually. Let our AI match you with the perfect internships, hackathons, and research positions based on your unique skills and goals.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/signup">
              <Button size="lg" className="w-full sm:w-auto text-lg h-14 px-8" rightIcon={<ArrowRight className="w-5 h-5" />}>
                Launch Your Career
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" size="lg" className="w-full sm:w-auto text-lg h-14 px-8 bg-white/50 backdrop-blur-sm border-slate-200 hover:bg-white/80">
                Student Login
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-white relative z-20 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Why use OpportunityPilot?</h2>
            <p className="text-slate-600">We've rebuilt the opportunity discovery experience from the ground up with AI.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 hover:shadow-lg hover:border-violet-100 transition-all group">
              <div className="w-14 h-14 rounded-xl bg-violet-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Target className="w-7 h-7 text-violet-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Precision Matching</h3>
              <p className="text-slate-600 leading-relaxed">
                Our AI analyzes your skills, experience, and preferences to recommend opportunities with a high probability of acceptance.
              </p>
            </div>
            
            {/* Feature 2 */}
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 hover:shadow-lg hover:border-indigo-100 transition-all group">
              <div className="w-14 h-14 rounded-xl bg-indigo-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-7 h-7 text-indigo-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Scam Detection</h3>
              <p className="text-slate-600 leading-relaxed">
                Every listing is scanned by our intelligent agents to detect anomalies and flag potential scams before you apply.
              </p>
            </div>
            
            {/* Feature 3 */}
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 hover:shadow-lg hover:border-blue-100 transition-all group">
              <div className="w-14 h-14 rounded-xl bg-blue-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Zap className="w-7 h-7 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Resume Analyzer</h3>
              <p className="text-slate-600 leading-relaxed">
                Upload your resume and get instant AI feedback on missing keywords and formatting improvements.
              </p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Landing;
