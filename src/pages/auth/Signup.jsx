import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Phone, Building, GraduationCap, Calendar, AlertCircle, ArrowRight } from 'lucide-react';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { authService } from '../../services/authService';

const signupSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().min(1, "Email is required").email("Invalid email address"),
  phone: z.string().min(10, "Valid phone number required"),
  college: z.string().optional(),
  department: z.string().optional(),
  degree: z.string().optional(),
  currentYear: z.string().optional(),
  graduationYear: z.string().optional(),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain an uppercase letter")
    .regex(/[a-z]/, "Password must contain a lowercase letter")
    .regex(/[0-9]/, "Password must contain a number")
    .regex(/[^A-Za-z0-9]/, "Password must contain a special character"),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const Signup = () => {
  const [error, setError] = useState(null);
  const [role, setRole] = useState(null);
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data) => {
    setError(null);
    const signupData = { ...data, role };
    
    if (role === 'student') {
      if (!data.college || !data.department || !data.degree || !data.currentYear || !data.graduationYear) {
        setError("Please fill in all college details for your student account.");
        return;
      }
    }

    const result = await authService.signup(signupData);
    
    if (result.error) {
      setError(result.error);
    } else {
      if (role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/student/onboarding');
      }
    }
  };

  if (role === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

        <div className="max-w-xl w-full space-y-8 glass-card p-10 relative z-10 text-center">
          <div className="mx-auto h-12 w-12 bg-gradient-to-tr from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-2xl">OP</span>
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-slate-900 tracking-tight">
            Choose Your Account Type
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Select how you want to participate in OpportunityPilot AI
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">
            <button
              onClick={() => setRole('student')}
              className="p-6 rounded-2xl border-2 border-slate-200 hover:border-violet-500 hover:bg-violet-50/30 transition-all text-left group flex flex-col justify-between h-48"
            >
              <div>
                <span className="inline-block p-3 rounded-lg bg-violet-100 text-violet-600 group-hover:scale-110 transition-transform">
                  <GraduationCap className="w-6 h-6" />
                </span>
                <h3 className="font-bold text-slate-800 text-lg mt-4">Student Account</h3>
                <p className="text-xs text-slate-500 mt-1">Discover opportunities, analyze your resume, and chat with AI.</p>
              </div>
              <span className="text-xs font-semibold text-violet-600 group-hover:translate-x-1 transition-transform inline-flex items-center mt-4">
                Sign up as Student <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </span>
            </button>

            <button
              onClick={() => setRole('admin')}
              className="p-6 rounded-2xl border-2 border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/30 transition-all text-left group flex flex-col justify-between h-48"
            >
              <div>
                <span className="inline-block p-3 rounded-lg bg-indigo-100 text-indigo-600 group-hover:scale-110 transition-transform">
                  <Building className="w-6 h-6" />
                </span>
                <h3 className="font-bold text-slate-800 text-lg mt-4">Admin Account</h3>
                <p className="text-xs text-slate-500 mt-1">Add opportunities, review verification documents, and send broadcasts.</p>
              </div>
              <span className="text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform inline-flex items-center mt-4">
                Sign up as Admin <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </span>
            </button>
          </div>

          <div className="mt-6 text-center">
            <p className="text-sm text-slate-600">
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-violet-600 hover:text-violet-500">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-violet-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

      <div className="max-w-2xl w-full space-y-8 glass-card p-10 relative z-10">
        <div className="text-center">
          <button 
            onClick={() => setRole(null)}
            className="text-xs font-medium text-slate-500 hover:text-slate-700 flex items-center mb-4 transition-colors"
          >
            ← Back to choice
          </button>
          <div className="mx-auto h-12 w-12 bg-gradient-to-tr from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-2xl">OP</span>
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-slate-900 tracking-tight">
            Create your {role === 'admin' ? 'Admin' : 'Student'} Account
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Join OpportunityPilot AI to discover your next big opportunity
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-lg flex items-start text-sm border border-red-100">
              <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Role Selector */}
          <div className="flex p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${role === 'student' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
              onClick={() => setRole('student')}
            >
              I am a Student
            </button>
            <button
              type="button"
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${role === 'admin' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
              onClick={() => setRole('admin')}
            >
              I am an Admin
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              placeholder="John Doe"
              leftIcon={<User className="h-5 w-5" />}
              error={errors.fullName?.message}
              {...register("fullName")}
            />
            <Input
              label="Email Address"
              type="email"
              placeholder={role === 'student' ? "student@college.edu" : "admin@college.edu"}
              leftIcon={<Mail className="h-5 w-5" />}
              error={errors.email?.message}
              {...register("email")}
            />
            <Input
              label="Phone Number"
              placeholder="+1 234 567 8900"
              leftIcon={<Phone className="h-5 w-5" />}
              error={errors.phone?.message}
              {...register("phone")}
            />
            
            {/* Conditional Student Fields */}
            {role === 'student' && (
              <>
                <Input
                  label="College Name"
                  placeholder="University of Technology"
                  leftIcon={<Building className="h-5 w-5" />}
                  error={errors.college?.message}
                  {...register("college")}
                />
                <Input
                  label="Degree"
                  placeholder="B.Tech"
                  leftIcon={<GraduationCap className="h-5 w-5" />}
                  error={errors.degree?.message}
                  {...register("degree")}
                />
                <Input
                  label="Department"
                  placeholder="Computer Science"
                  leftIcon={<GraduationCap className="h-5 w-5" />}
                  error={errors.department?.message}
                  {...register("department")}
                />
                <Input
                  label="Current Year"
                  placeholder="3rd Year"
                  leftIcon={<Calendar className="h-5 w-5" />}
                  error={errors.currentYear?.message}
                  {...register("currentYear")}
                />
                <Input
                  label="Graduation Year"
                  placeholder="2026"
                  leftIcon={<Calendar className="h-5 w-5" />}
                  error={errors.graduationYear?.message}
                  {...register("graduationYear")}
                />
              </>
            )}

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              leftIcon={<Lock className="h-5 w-5" />}
              error={errors.password?.message}
              {...register("password")}
            />
            <Input
              label="Confirm Password"
              type="password"
              placeholder="••••••••"
              leftIcon={<Lock className="h-5 w-5" />}
              error={errors.confirmPassword?.message}
              {...register("confirmPassword")}
            />
          </div>

          <div className="flex items-start">
            <div className="flex items-center h-5">
              <input
                id="terms"
                type="checkbox"
                required
                className="h-4 w-4 text-violet-600 focus:ring-violet-500 border-slate-300 rounded"
              />
            </div>
            <div className="ml-3 text-sm">
              <label htmlFor="terms" className="font-medium text-slate-700">
                I agree to the <Link to="/terms" className="text-violet-600 hover:underline">Terms of Service</Link> and <Link to="/privacy" className="text-violet-600 hover:underline">Privacy Policy</Link>
              </label>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full"
            isLoading={isSubmitting}
            rightIcon={<ArrowRight className="h-5 w-5" />}
          >
            Create Account
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-violet-600 hover:text-violet-500">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
