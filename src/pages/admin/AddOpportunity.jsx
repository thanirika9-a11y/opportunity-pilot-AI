import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { db } from '../../firebase/config';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle, CheckCircle, Search, AlertTriangle } from 'lucide-react';

const opportunitySchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  organization: z.string().min(2, "Organization name required"),
  category: z.enum(['job', 'internship', 'hackathon', 'research', 'scholarship', 'fellowship', 'workshop', 'competition']),
  description: z.string().min(20, "Description must be at least 20 characters"),
  location: z.string().min(2, "Location is required"),
  workMode: z.enum(['remote', 'hybrid', 'onsite']),
  stipendOrSalary: z.string(),
  deadline: z.string().min(1, "Deadline is required"),
  applicationURL: z.string().url("Must be a valid URL"),
});

const AddOpportunity = () => {
  const { currentUser } = useAuth();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scamAnalysis, setScamAnalysis] = useState(null);
  const [submitStatus, setSubmitStatus] = useState(null);

  const { register, handleSubmit, control, formState: { errors, isSubmitting }, watch } = useForm({
    resolver: zodResolver(opportunitySchema),
    defaultValues: {
      category: 'internship',
      workMode: 'remote'
    }
  });

  const formData = watch();

  const handleAnalyzeScam = async (e) => {
    e.preventDefault(); // Prevent form submission
    
    // Basic validation before sending to AI
    const title = formData.title;
    const org = formData.organization;
    const url = formData.applicationURL;
    const desc = formData.description;

    if (!title || !org || !url || !desc) {
      alert("Please fill in Title, Organization, URL, and Description before checking for scams.");
      return;
    }

    setIsAnalyzing(true);
    setScamAnalysis(null);

    try {
      const response = await fetch('http://localhost:5000/api/ai/scam-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          title, 
          organization: org, 
          applicationURL: url, 
          description: desc,
          stipend: formData.stipendOrSalary 
        })
      });
      
      if (!response.ok) throw new Error('Failed to run scam check');
      
      const data = await response.json();
      setScamAnalysis(data);
    } catch (error) {
      console.error(error);
      alert('Error running scam check. Make sure the backend is running.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      setSubmitStatus({ type: 'loading' });
      
      const newOpportunity = {
        ...data,
        scamRiskScore: scamAnalysis?.riskScore || 0,
        verificationStatus: 'verified', // Admin adding it directly
        createdBy: currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        viewCount: 0,
        saveCount: 0,
        applicationCount: 0,
      };

      await addDoc(collection(db, 'opportunities'), newOpportunity);
      setSubmitStatus({ type: 'success', message: 'Opportunity added successfully!' });
      
    } catch (error) {
      console.error("Error adding opportunity:", error);
      setSubmitStatus({ type: 'error', message: 'Failed to add opportunity.' });
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Add New Opportunity</h1>
        <p className="text-slate-500 text-sm">Create and publish a new opportunity for students.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Form */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Opportunity Title" placeholder="e.g. Frontend Engineering Intern" error={errors.title?.message} {...register("title")} />
              <Input label="Organization" placeholder="e.g. Google" error={errors.organization?.message} {...register("organization")} />
              
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Category</label>
                <select className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500" {...register("category")}>
                  <option value="internship">Internship</option>
                  <option value="job">Job</option>
                  <option value="hackathon">Hackathon</option>
                  <option value="research">Research</option>
                </select>
                {errors.category && <p className="text-xs text-red-500">{errors.category.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Work Mode</label>
                <select className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500" {...register("workMode")}>
                  <option value="remote">Remote</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="onsite">On-site</option>
                </select>
                {errors.workMode && <p className="text-xs text-red-500">{errors.workMode.message}</p>}
              </div>

              <Input label="Location" placeholder="e.g. Bangalore, India" error={errors.location?.message} {...register("location")} />
              <Input label="Stipend / Salary" placeholder="e.g. 50k / month" error={errors.stipendOrSalary?.message} {...register("stipendOrSalary")} />
              <Input label="Deadline" type="date" error={errors.deadline?.message} {...register("deadline")} />
              <Input label="Official Application URL" placeholder="https://..." error={errors.applicationURL?.message} {...register("applicationURL")} />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Description & Responsibilities</label>
              <textarea 
                className={`w-full min-h-[150px] rounded-lg border ${errors.description ? 'border-red-500 focus:ring-red-500' : 'border-slate-300 focus:ring-violet-500'} bg-white p-3 text-sm focus:outline-none focus:ring-2`}
                placeholder="Detail the opportunity..."
                {...register("description")}
              ></textarea>
              {errors.description && <p className="text-xs text-red-500">{errors.description.message}</p>}
            </div>

            {submitStatus?.type === 'success' && (
              <div className="bg-emerald-50 text-emerald-600 p-4 rounded-lg flex items-start text-sm border border-emerald-100">
                <CheckCircle className="h-5 w-5 mr-2" />
                <span>{submitStatus.message}</span>
              </div>
            )}
            
            {submitStatus?.type === 'error' && (
              <div className="bg-red-50 text-red-600 p-4 rounded-lg flex items-start text-sm border border-red-100">
                <AlertCircle className="h-5 w-5 mr-2" />
                <span>{submitStatus.message}</span>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button type="button" variant="outline">Save as Draft</Button>
              <Button type="submit" isLoading={isSubmitting || submitStatus?.type === 'loading'}>Publish Opportunity</Button>
            </div>
          </form>
        </div>

        {/* AI Scam Detection Panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 rounded-xl shadow-lg p-6 text-white relative overflow-hidden">
            {/* Decoration */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-violet-600 rounded-full mix-blend-screen filter blur-2xl opacity-50"></div>
            
            <div className="flex justify-between items-center mb-4 relative z-10">
              <h3 className="text-lg font-bold flex items-center">
                <Search className="w-5 h-5 mr-2 text-violet-400" />
                AI Scam Check
              </h3>
            </div>
            
            <p className="text-sm text-slate-400 mb-6 relative z-10">
              Run our AI agent to analyze the provided details and links for potential scams.
            </p>

            <Button 
              type="button"
              className="w-full bg-violet-600 hover:bg-violet-700 border-none relative z-10"
              onClick={handleAnalyzeScam}
              isLoading={isAnalyzing}
            >
              Analyze with AI
            </Button>

            {scamAnalysis && (
              <div className="mt-6 pt-6 border-t border-slate-800 space-y-4 relative z-10">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-400">Risk Score</span>
                  <span className={`text-xl font-bold ${scamAnalysis.riskLevel === 'High' ? 'text-red-400' : 'text-emerald-400'}`}>
                    {scamAnalysis.riskScore}/100
                  </span>
                </div>
                
                {scamAnalysis.warnings.length > 0 && (
                  <div>
                    <span className="text-sm text-slate-400 mb-2 block">Flags Detected</span>
                    <ul className="space-y-2">
                      {scamAnalysis.warnings.map((w, i) => (
                        <li key={i} className="text-xs bg-red-900/30 text-red-300 p-2 rounded flex items-start border border-red-800/50">
                          <AlertTriangle className="w-3 h-3 mr-2 mt-0.5 flex-shrink-0" />
                          {w}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                <div className="bg-slate-800/50 p-3 rounded-lg text-sm">
                  <strong className="text-slate-300 block mb-1">AI Recommendation:</strong>
                  <span className="text-slate-400">{scamAnalysis.recommendation}</span>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default AddOpportunity;
