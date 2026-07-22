import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { CheckCircle, ArrowRight, Upload } from 'lucide-react';

const STEPS = ['Academic Details', 'Skills', 'Interests', 'Preferences', 'Resume', 'Notifications'];

const Onboarding = () => {
  const { currentUser, userProfile } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    cgpa: '',
    skills: [],
    customSkill: '',
    interests: [],
    preferredType: '',
    preferredLocation: '',
    workMode: 'hybrid',
    stipend: '',
    resumeURL: '',
    notifications: { email: true, inApp: true, deadlines: true }
  });

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) setCurrentStep(s => s + 1);
  };

  const handleFinish = async () => {
    try {
      await setDoc(doc(db, 'users', currentUser.uid), {
        ...formData,
        profileCompletion: 100
      }, { merge: true });
      navigate('/student/dashboard');
    } catch (error) {
      console.error("Error saving onboarding data", error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-12 px-4 sm:px-6">
      <div className="max-w-3xl w-full space-y-8 glass-card p-10">
        
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            {STEPS.map((step, idx) => (
              <div key={idx} className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${idx <= currentStep ? 'bg-violet-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                  {idx < currentStep ? <CheckCircle className="w-5 h-5" /> : idx + 1}
                </div>
                <span className="text-xs mt-1 text-slate-500 hidden sm:block">{step}</span>
              </div>
            ))}
          </div>
          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-violet-600 h-full transition-all duration-300" 
              style={{ width: `${((currentStep) / (STEPS.length - 1)) * 100}%` }}
            />
          </div>
        </div>

        {/* Step Content Placeholder */}
        <div className="min-h-[300px]">
          <h2 className="text-2xl font-bold mb-4">{STEPS[currentStep]}</h2>
          
          {currentStep === 0 && (
            <div className="space-y-4">
              <Input label="CGPA (Optional)" placeholder="8.5" value={formData.cgpa} onChange={e => setFormData({...formData, cgpa: e.target.value})} />
              <p className="text-sm text-slate-500">Other academic details were collected during signup.</p>
            </div>
          )}

          {currentStep === 1 && (
            <div className="space-y-4">
              <Input label="Add Skill" placeholder="e.g. React, Python" value={formData.customSkill} onChange={e => setFormData({...formData, customSkill: e.target.value})} />
              <Button type="button" onClick={() => {
                if (formData.customSkill) {
                  setFormData({...formData, skills: [...formData.skills, formData.customSkill], customSkill: ''});
                }
              }}>Add</Button>
              <div className="flex flex-wrap gap-2 mt-4">
                {formData.skills.map((skill, idx) => (
                  <span key={idx} className="bg-violet-100 text-violet-800 px-3 py-1 rounded-full text-sm font-medium">{skill}</span>
                ))}
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="border-2 border-dashed border-slate-300 rounded-lg p-12 flex flex-col items-center justify-center text-center hover:bg-slate-50 transition-colors cursor-pointer">
              <Upload className="h-12 w-12 text-slate-400 mb-4" />
              <p className="text-sm text-slate-600 font-medium">Click to upload your resume (PDF/DOCX)</p>
              <p className="text-xs text-slate-500 mt-1">Max file size: 5MB</p>
            </div>
          )}

          {/* Add basic placeholders for other steps */}
          {(currentStep === 2 || currentStep === 3 || currentStep === 5) && (
            <p className="text-slate-500">Form fields for {STEPS[currentStep]} will go here.</p>
          )}
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-8 pt-6 border-t border-slate-200">
          <Button 
            variant="outline" 
            onClick={() => setCurrentStep(s => s - 1)} 
            disabled={currentStep === 0}
          >
            Back
          </Button>
          
          {currentStep < STEPS.length - 1 ? (
            <Button onClick={handleNext} rightIcon={<ArrowRight className="w-4 h-4" />}>
              Next Step
            </Button>
          ) : (
            <Button onClick={handleFinish} rightIcon={<CheckCircle className="w-4 h-4" />}>
              Complete Profile
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
