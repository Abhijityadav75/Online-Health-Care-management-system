import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { Shield, Lock, Mail, Phone, User, Eye, EyeOff, AlertCircle, Calendar as CalendarIcon, FileText as FileTextIcon, Headphones as HeadphonesIcon, X, CheckCircle2 } from 'lucide-react';

export const AuthScreen: React.FC = () => {
  const { login, registerUser } = useApp();
  const [isRegistering, setIsRegistering] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>('patient');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Forgot password modal state
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [forgotInput, setForgotInput] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('john@example.com');
  const [loginPassword, setLoginPassword] = useState('password123');
  const [rememberMe, setRememberMe] = useState(true);

  // Registration form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regDob] = useState('15 Jan 1995');
  const [regGender] = useState('Male');
  const [regAddress] = useState('123, Green Park, New Delhi');
  const [regEmergency] = useState('+91 87654 32109');

  // Doctor specific registration fields
  const [regSpecialization, setRegSpecialization] = useState('Cardiologist');
  const [regQualification, setRegQualification] = useState('MBBS, MD');
  const [regExperience, setRegExperience] = useState('5');
  const [regHospital, setRegHospital] = useState('MediCare Hospital');
  const [regFee, setRegFee] = useState('700');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!loginEmail.trim()) {
      setErrorMessage('Email or phone number is required.');
      return;
    }
    if (!loginPassword) {
      setErrorMessage('Password is required.');
      return;
    }

    if (selectedRole === 'patient') {
      const isEmail = loginEmail.includes('@');
      const isPhone = /^[+]?[0-9\s-]{10,15}$/.test(loginEmail);
      if (!isEmail && !isPhone) {
        setErrorMessage('Enter a valid email address or phone number.');
        return;
      }
    }

    setIsLoading(true);
    setTimeout(() => {
      const res = login(loginEmail, loginPassword, selectedRole);
      setIsLoading(false);
      if (!res.success) {
        setErrorMessage(res.message || 'Invalid email/phone or password.');
      } else {
        if (rememberMe) {
          localStorage.setItem('medicare_remember', 'true');
        } else {
          localStorage.removeItem('medicare_remember');
        }
      }
    }, 400);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!regName || !regEmail || !regPassword) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    registerUser({
      name: regName,
      email: regEmail,
      phone: regPhone || '+91 98765 43210',
      password: regPassword || 'password123',
      role: selectedRole,
      dob: regDob,
      gender: regGender,
      address: regAddress,
      emergencyContact: regEmergency,
      specialization: selectedRole === 'doctor' ? regSpecialization : undefined,
      qualification: selectedRole === 'doctor' ? regQualification : undefined,
      experience: selectedRole === 'doctor' ? parseInt(regExperience) || 5 : undefined,
      hospital: selectedRole === 'doctor' ? regHospital : undefined,
      consultationFee: selectedRole === 'doctor' ? parseInt(regFee) || 500 : undefined
    });
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotInput.trim()) {
      alert('Please enter your registered email or phone number.');
      return;
    }
    setForgotSent(true);
    setTimeout(() => {
      setShowForgotPasswordModal(false);
      setForgotSent(false);
      setForgotInput('');
      alert('Password reset instructions have been sent to your registered email/phone.');
    }, 1000);
  };

  const setDemoAccount = (role: UserRole) => {
    setSelectedRole(role);
    setErrorMessage('');
    if (role === 'patient') setLoginEmail('john@example.com');
    else if (role === 'doctor') setLoginEmail('ananya@medicare.local');
    else if (role === 'admin') setLoginEmail('admin@medicare.local');
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-slate-50 flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-slate-200">
        {/* Left Form Section */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-between">
          <div>
            <div className="mb-6">
              <span className="text-xs font-bold text-slate-500 tracking-wide">
                {isRegistering ? 'Get Started' : 'Welcome Back'}
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1 tracking-tight">
                {isRegistering ? 'Create Account in ' : 'Sign In to '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">MediCare</span>
              </h2>
              <p className="text-sm text-slate-500 mt-1.5">
                {isRegistering ? 'Join MediCare for secure healthcare management.' : 'Access your personalized healthcare dashboard.'}
              </p>
            </div>

            {/* Role Selection Tabs */}
            <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1.5 rounded-2xl mb-6">
              <button
                type="button"
                onClick={() => { setSelectedRole('patient'); setDemoAccount('patient'); }}
                className={`py-2.5 text-xs font-bold rounded-xl transition cursor-pointer ${selectedRole === 'patient' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Patient
              </button>
              <button
                type="button"
                onClick={() => { setSelectedRole('doctor'); setDemoAccount('doctor'); }}
                className={`py-2.5 text-xs font-bold rounded-xl transition cursor-pointer ${selectedRole === 'doctor' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Doctor
              </button>
              <button
                type="button"
                onClick={() => { setSelectedRole('admin'); setDemoAccount('admin'); }}
                className={`py-2.5 text-xs font-bold rounded-xl transition cursor-pointer ${selectedRole === 'admin' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Admin
              </button>
            </div>

            {/* Quick Demo Login Credentials Box */}
            {!isRegistering && (
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-4 mb-5 space-y-2 text-xs text-slate-800 shadow-2xs">
                <div className="font-extrabold text-blue-900 flex items-center justify-between">
                  <span>🔑 Default Login ID & Passwords:</span>
                  <span className="text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded-full font-bold">Password for all: password123</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => { setSelectedRole('patient'); setLoginEmail('john@example.com'); setLoginPassword('password123'); }}
                    className="p-2 bg-white hover:bg-blue-600 hover:text-white rounded-xl border border-blue-200 text-left transition cursor-pointer group"
                  >
                    <span className="block font-bold text-blue-700 group-hover:text-white">Patient:</span>
                    <span className="font-mono text-[11px] text-slate-600 group-hover:text-blue-100">john@example.com</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSelectedRole('doctor'); setLoginEmail('ananya@medicare.local'); setLoginPassword('password123'); }}
                    className="p-2 bg-white hover:bg-blue-600 hover:text-white rounded-xl border border-blue-200 text-left transition cursor-pointer group"
                  >
                    <span className="block font-bold text-blue-700 group-hover:text-white">Doctor:</span>
                    <span className="font-mono text-[11px] text-slate-600 group-hover:text-blue-100">ananya@medicare.local</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSelectedRole('admin'); setLoginEmail('admin@medicare.local'); setLoginPassword('password123'); }}
                    className="p-2 bg-white hover:bg-blue-600 hover:text-white rounded-xl border border-blue-200 text-left transition cursor-pointer group"
                  >
                    <span className="block font-bold text-blue-700 group-hover:text-white">Admin:</span>
                    <span className="font-mono text-[11px] text-slate-600 group-hover:text-blue-100">admin@medicare.local</span>
                  </button>
                </div>
              </div>
            )}

            {/* Error feedback */}
            {errorMessage && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-semibold flex items-center space-x-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* LOGIN FORM */}
            {!isRegistering ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Email or Phone Number</label>
                  <div className="relative">
                    <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none transition"
                      placeholder="name@example.com or phone"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Password</label>
                  <div className="relative">
                    <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full pl-11 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none transition"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={rememberMe} 
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer" 
                    />
                    <span className="text-slate-600 font-medium">Remember me</span>
                  </label>
                  <button 
                    type="button"
                    onClick={() => setShowForgotPasswordModal(true)} 
                    className="text-blue-600 font-bold hover:underline cursor-pointer bg-transparent border-none p-0"
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-500/30 transition flex items-center justify-center space-x-2 mt-2 cursor-pointer disabled:opacity-70"
                >
                  {isLoading ? <span>Signing In...</span> : <span>Sign In</span>}
                </button>
              </form>
            ) : (
              /* REGISTRATION FORM */
              <form onSubmit={handleRegisterSubmit} className="space-y-4 max-h-[380px] overflow-y-auto pr-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Full Name</label>
                  <div className="relative">
                    <User className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
                      placeholder="John Doe"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Email Address</label>
                  <div className="relative">
                    <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Phone Number</label>
                  <div className="relative">
                    <Phone className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      className="w-full pl-11 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Password</label>
                  <div className="relative">
                    <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="w-full pl-11 pr-12 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {selectedRole === 'doctor' && (
                  <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-200 space-y-3">
                    <h4 className="text-xs font-bold text-blue-900 uppercase tracking-wider">Doctor Professional Details</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Specialization</label>
                        <input
                          type="text"
                          value={regSpecialization}
                          onChange={(e) => setRegSpecialization(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Qualification</label>
                        <input
                          type="text"
                          value={regQualification}
                          onChange={(e) => setRegQualification(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Experience (Years)</label>
                        <input
                          type="number"
                          value={regExperience}
                          onChange={(e) => setRegExperience(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">Consultation Fee (₹)</label>
                        <input
                          type="number"
                          value={regFee}
                          onChange={(e) => setRegFee(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-500/30 transition mt-2 cursor-pointer"
                >
                  {selectedRole === 'doctor' ? 'Register Doctor Account' : 'Create Account'}
                </button>
              </form>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 text-center text-xs text-slate-600">
            {isRegistering ? (
              <p>
                Already have an account?{' '}
                <button onClick={() => setIsRegistering(false)} className="text-blue-600 font-bold hover:underline cursor-pointer bg-transparent border-none">
                  Login
                </button>
              </p>
            ) : (
              <p>
                Don't have an account?{' '}
                <button onClick={() => setIsRegistering(true)} className="text-blue-600 font-bold hover:underline cursor-pointer bg-transparent border-none">
                  Sign Up
                </button>
              </p>
            )}
          </div>
        </div>

        {/* Right Hospital Building Visual Section */}
        <div className="lg:col-span-5 relative overflow-hidden bg-slate-900 hidden lg:flex items-end justify-center p-8">
          <img
            src="https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&q=80&w=1200"
            alt="MediCare Hospital Building"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-85"
          />
          <div className="absolute inset-x-0 bottom-0 top-16 flex items-end justify-center pointer-events-none">
            <img
              src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=1000"
              alt="Professional Female Doctor"
              className="max-h-[90%] object-contain object-bottom drop-shadow-2xl"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/20 to-transparent pointer-events-none"></div>

          {/* Floating White Feature Card overlay */}
          <div className="relative z-10 w-full max-w-sm bg-white/95 backdrop-blur-md p-5 rounded-3xl shadow-2xl border border-white/50 space-y-3 mb-4">
            <div className="flex items-center space-x-3 pb-2.5 border-b border-slate-100">
              <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-xs">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm">Trusted Healthcare</h3>
                <p className="text-[11px] text-slate-500 font-medium">For a Healthier Tomorrow</p>
              </div>
            </div>

            <div className="space-y-2.5 pt-0.5">
              <div className="flex items-center space-x-3 text-slate-700 text-xs font-semibold">
                <div className="w-7 h-7 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Lock className="w-3.5 h-3.5" />
                </div>
                <span>Secure & Encrypted</span>
              </div>
              <div className="flex items-center space-x-3 text-slate-700 text-xs font-semibold">
                <div className="w-7 h-7 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <CalendarIcon className="w-3.5 h-3.5" />
                </div>
                <span>Easy Appointment Booking</span>
              </div>
              <div className="flex items-center space-x-3 text-slate-700 text-xs font-semibold">
                <div className="w-7 h-7 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <FileTextIcon className="w-3.5 h-3.5" />
                </div>
                <span>Access Medical Records</span>
              </div>
              <div className="flex items-center space-x-3 text-slate-700 text-xs font-semibold">
                <div className="w-7 h-7 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <HeadphonesIcon className="w-3.5 h-3.5" />
                </div>
                <span>24/7 Clinical Support</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotPasswordModal && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-extrabold text-slate-900">Reset Your Password</h3>
              <button 
                onClick={() => setShowForgotPasswordModal(false)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Enter your registered email address or phone number and we will send you a secure link to reset your password.
            </p>
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Email or Phone Number</label>
                <input
                  type="text"
                  required
                  value={forgotInput}
                  onChange={(e) => setForgotInput(e.target.value)}
                  placeholder="name@example.com or +91..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>
              {forgotSent && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs font-semibold">
                  Sending reset instructions...
                </div>
              )}
              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForgotPasswordModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={forgotSent}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 cursor-pointer disabled:opacity-50"
                >
                  Send Reset Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
