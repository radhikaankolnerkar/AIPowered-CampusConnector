import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Mail, Lock, User as UserIcon, Phone, AlertTriangle, ShieldCheck } from 'lucide-react';

export const AuthPage: React.FC = () => {
  const { login, register, verifyPhoneOTP, resendPhoneOTP } = useAuth();

  const [authMode, setAuthMode] = useState<'welcome' | 'login' | 'register'>('welcome');
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<'student' | 'faculty' | 'placement' | 'admin'>('student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  
  // Registration specs
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+91');
  const [department, setDepartment] = useState('');
  const [branch, setBranch] = useState('');
  const [semester, setSemester] = useState<number>(1);
  const [section, setSection] = useState('');
  const [enrollmentNumber, setEnrollmentNumber] = useState('');
  const [gender, setGender] = useState('Male');

  // OTP State
  const [showOTP, setShowOTP] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [emailSentState, setEmailSentState] = useState(false);

  const validateInputs = (): boolean => {


    // 2. Phone validation (+91 followed by 10 digits)
    if (!/^\+91\d{10}$/.test(phone)) {
      setError('Phone number must start with +91 followed by exactly 10 digits.');
      return false;
    }

    // 3. Password matching
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (isLogin) {
        const data = await login(email, password, rememberMe);
        if (data.unverifiedPhone) {
          setRegPhone(data.phone);
          setShowOTP(true);
        } else if (data.unverifiedEmail) {
          setEmailSentState(true);
        }
      } else {
        // Register inputs validation
        if (!validateInputs()) {
          setLoading(false);
          return;
        }

        const payload = {
          fullName,
          email,
          phone,
          password,
          role,
          department,
          branch,
          semester,
          section,
          enrollmentNumber
        };

        await register(payload);
        await login(email, password, rememberMe);
      }
    } catch (err: any) {
      if (err.response?.data?.errors) {
        setError(err.response.data.errors.map((e: any) => e.msg).join(', '));
      } else {
        setError(err.response?.data?.message || 'Authentication failed. Please verify inputs.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOTPSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await verifyPhoneOTP(regPhone, otpCode);
      setShowOTP(false);
      setEmailSentState(true); // transitions to check-email instructions screen
    } catch (err: any) {
      setError(err.response?.data?.message || 'Incorrect OTP code');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await resendPhoneOTP(regPhone);
      setSuccessMsg('Verification code email has been resent.');
    } catch (err: any) {
      setError('Failed to resend code');
    }
  };

  return (
    <div className="min-h-screen bg-darkBg flex items-center justify-center p-6 relative overflow-hidden cc-grid-bg">
      <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-amber-500/10 blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-orange-500/10 blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-2xl relative z-10 space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto h-12 w-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg">
            <Sparkles className="h-6 w-6 animate-pulse" />
          </div>
          <h1 className="text-2xl font-black bg-gradient-to-r from-indigo-500 to-indigo-600 bg-clip-text text-transparent">
            AIPowered CampusConnector
          </h1>
          <p className="text-xs text-slate-400">Official College Co-Pilot Portal</p>
        </div>

        {error && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/25 text-rose-400 rounded-xl text-xs flex items-center space-x-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span className="font-semibold">{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 rounded-xl text-xs flex items-center space-x-2">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span className="font-semibold">{successMsg}</span>
          </div>
        )}

        {/* WELCOME SPLASH SCREEN OR LOGIN/REGISTER FORM */}
        {authMode === 'welcome' ? (
          <div className="glass-card p-8 rounded-3xl border shadow-2xl text-center space-y-6 max-w-md mx-auto transform transition-all duration-300">
            {/* Animated Logo Container */}
            <div className="relative w-20 h-20 mx-auto flex items-center justify-center bg-gradient-to-tr from-indigo-500 to-indigo-600 text-white rounded-3xl shadow-xl transition-transform duration-300">
              <Sparkles className="h-10 w-10 animate-pulse" />
              <div className="absolute -inset-1 rounded-3xl bg-indigo-500/20 blur animate-ping pointer-events-none"></div>
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
                Welcome to AIPowered CampusConnector
              </h2>
              <p className="text-[11px] text-slate-400 max-w-sm mx-auto leading-relaxed">
                Connect, collaborate, and manage your college lifecycle. Access schedules, resources, assignments, and AI utilities.
              </p>
            </div>

            <div className="flex flex-col space-y-2.5 pt-2">
              <button
                onClick={() => { setAuthMode('login'); setIsLogin(true); }}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-xl shadow active:scale-[0.98] transition-all uppercase tracking-wider text-[10px]"
              >
                Sign In to Account
              </button>
              <button
                onClick={() => { setAuthMode('register'); setIsLogin(false); }}
                className="w-full py-3 border border-slate-700 hover:border-indigo-500/50 hover:bg-indigo-500/5 text-slate-700 dark:text-slate-300 font-extrabold rounded-xl active:scale-[0.98] transition-all uppercase tracking-wider text-[10px]"
              >
                Create New Profile
              </button>
            </div>

            {/* Mock SSO Access Buttons */}
            <div className="space-y-2.5 pt-4 border-t border-slate-750">
              <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500 block">Instant Mock Test Account SSO</span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={async () => {
                    setError('');
                    setLoading(true);
                    try {
                      await login('student.test@campusconnect.com', 'Password123!', false);
                    } catch (err: any) {
                      setError(err.response?.data?.message || 'Login failed');
                    } finally {
                      setLoading(false);
                    }
                  }}
                  className="w-full flex items-center justify-center space-x-1.5 py-2 border border-slate-700/80 hover:bg-slate-900 rounded-xl text-[10px] font-bold text-slate-700 dark:text-slate-300 transition-all active:scale-[0.98]"
                >
                  <span>Student Mock SSO</span>
                </button>
                <button
                  onClick={async () => {
                    setError('');
                    setLoading(true);
                    try {
                      await login('faculty.test@campusconnect.com', 'Password123!', false);
                    } catch (err: any) {
                      setError(err.response?.data?.message || 'Login failed');
                    } finally {
                      setLoading(false);
                    }
                  }}
                  className="w-full flex items-center justify-center space-x-1.5 py-2 border border-slate-700/80 hover:bg-slate-900 rounded-xl text-[10px] font-bold text-slate-700 dark:text-slate-300 transition-all active:scale-[0.98]"
                >
                  <span>Faculty Mock SSO</span>
                </button>
              </div>
            </div>
          </div>
        ) : emailSentState ? (
          /* EMAIL ACTIVATION PENDING SCREEN */
          <div className="glass-card p-8 rounded-3xl border text-center space-y-4">
            <Mail className="h-10 w-1/12 mx-auto text-indigo-500 animate-bounce" />
            <h3 className="font-bold text-sm text-slate-100">Activate Your Account</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
              We have forwarded a secure registration confirmation link to your college inbox. Please click the link to activate your profile.
            </p>
            <button
              onClick={() => { setEmailSentState(false); setAuthMode('login'); setIsLogin(true); }}
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-md"
            >
              Return to Login Screen
            </button>
          </div>
        ) : showOTP ? (
          /* OTP SCREEN */
          <form onSubmit={handleOTPSubmit} className="glass-card p-6 rounded-3xl border max-w-md mx-auto space-y-4 shadow-2xl">
            <div className="text-center">
              <Phone className="h-8 w-8 text-indigo-500 mx-auto" />
              <h3 className="font-bold text-sm mt-2 text-slate-100">Confirm Verification OTP</h3>
              <p className="text-[10px] text-slate-400 mt-1">A verification code was dispatched to your email address.</p>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] uppercase font-bold text-slate-400 block">6-Digit Code</label>
              <input
                type="text"
                required
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                className="w-full px-4 py-2 border border-slate-700 rounded-xl bg-slate-900 text-center tracking-widest text-lg font-black text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button type="submit" disabled={loading} className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow active:scale-95 transition-all">
              Verify OTP Code
            </button>

            <button type="button" onClick={handleResend} className="w-full text-center text-[10px] text-indigo-400 hover:underline">
              Resend Verification Email
            </button>
          </form>
        ) : (
          /* SIGNIN / REGISTER FORM */
          <div className="glass-card p-6 rounded-3xl border shadow-2xl space-y-6">
            <div className="flex justify-between items-center">
              <button
                type="button"
                onClick={() => setAuthMode('welcome')}
                className="text-[9px] font-black uppercase tracking-wider text-slate-400 hover:text-indigo-500 transition-colors"
              >
                ← Back to Welcome Screen
              </button>
            </div>

            <div className="grid grid-cols-2 border border-slate-700/80 p-1 rounded-2xl bg-slate-900/40">
              <button type="button" onClick={() => { setIsLogin(true); setAuthMode('login'); }} className={`py-2 rounded-xl text-xs font-bold transition-all ${isLogin ? 'bg-indigo-600 text-white shadow' : 'text-slate-400'}`}>
                Sign In
              </button>
              <button type="button" onClick={() => { setIsLogin(false); setAuthMode('register'); }} className={`py-2 rounded-xl text-xs font-bold transition-all ${!isLogin ? 'bg-indigo-600 text-white shadow' : 'text-slate-400'}`}>
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs text-slate-300">
              {/* Registration Grid */}
              {!isLogin ? (
                <div className="space-y-4">
                  {/* Role and Gender selector */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-bold text-slate-400">Account Role</label>
                      <select value={role} onChange={(e: any) => setRole(e.target.value)} className="w-full px-3 py-2 border border-slate-700 rounded-xl bg-slate-900">
                        <option value="student">Student</option>
                        <option value="faculty">Faculty Member</option>
                        <option value="placement">Placement Officer</option>
                        <option value="admin">System Admin</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-bold text-slate-400">Gender</label>
                      <select value={gender} onChange={(e) => setGender(e.target.value)} className="w-full px-3 py-2 border border-slate-700 rounded-xl bg-slate-900">
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  {/* Personal Columns splits */}
                  <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-4">
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <label className="text-[9px] uppercase font-bold text-slate-400">Full Name</label>
                        <input type="text" required placeholder="John Smith" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2 border border-slate-700 rounded-xl bg-slate-900" />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] uppercase font-bold text-slate-400">Email Address</label>
                        <input type="email" required placeholder="your.email@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 border border-slate-700 rounded-xl bg-slate-900" />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] uppercase font-bold text-slate-400">Phone Number (with +91)</label>
                        <input type="text" required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 border border-slate-700 rounded-xl bg-slate-900" />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-1">
                        <label className="text-[9px] uppercase font-bold text-slate-400">Department</label>
                        <input type="text" required placeholder="e.g. CS, IT" value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full px-3 py-2 border border-slate-700 rounded-xl bg-slate-900" />
                      </div>

                      {role === 'student' && (
                        <>
                          <div className="grid grid-cols-3 gap-2">
                            <div className="space-y-1">
                              <label className="text-[9px] uppercase font-bold text-slate-400">Branch</label>
                              <input type="text" placeholder="CSE" value={branch} onChange={(e) => setBranch(e.target.value)} className="w-full px-2 py-2 border border-slate-700 rounded-xl bg-slate-900" />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] uppercase font-bold text-slate-400">Semester</label>
                              <input type="number" min={1} max={8} value={semester} onChange={(e) => setSemester(Number(e.target.value))} className="w-full px-2 py-2 border border-slate-700 rounded-xl bg-slate-900" />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] uppercase font-bold text-slate-400">Section</label>
                              <input type="text" placeholder="A" value={section} onChange={(e) => setSection(e.target.value)} className="w-full px-2 py-2 border border-slate-700 rounded-xl bg-slate-900" />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] uppercase font-bold text-slate-400">Enrollment Number</label>
                            <input type="text" placeholder="0187CS211025" value={enrollmentNumber} onChange={(e) => setEnrollmentNumber(e.target.value)} className="w-full px-3 py-2 border border-slate-700 rounded-xl bg-slate-900" />
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Password inputs */}
                  <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-4">
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-bold text-slate-400">Password</label>
                      <input type="password" required placeholder="Min 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 border border-slate-700 rounded-xl bg-slate-900" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-bold text-slate-400">Confirm Password</label>
                      <input type="password" required placeholder="Min 8 characters" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full px-3 py-2 border border-slate-700 rounded-xl bg-slate-900" />
                    </div>
                  </div>
                </div>
              ) : (
                /* Login inputs */
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-slate-400">Email Address</label>
                    <input type="email" required placeholder="your.email@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2.5 border border-slate-700 rounded-xl bg-slate-900 text-white focus:outline-none" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-slate-400">Password</label>
                    <input type="password" required placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-2.5 border border-slate-700 rounded-xl bg-slate-900 text-white focus:outline-none" />
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-slate-400 select-none">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
                      <span>Remember Me</span>
                    </label>
                  </div>
                </div>
              )}

              <button type="submit" disabled={loading} className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-600/40 text-white font-extrabold rounded-xl shadow shadow-indigo-600/10 active:scale-[0.98] transition-all uppercase tracking-wider">
                {loading ? 'Processing...' : isLogin ? 'Access Account' : 'Verify via Phone SMS'}
              </button>
            </form>

            {/* Google Mock Login Button */}
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-slate-800"></div>
              <span className="flex-shrink mx-4 text-slate-500 text-[10px] font-bold uppercase tracking-wider">Mock SSO</span>
              <div className="flex-grow border-t border-slate-800"></div>
            </div>

            <button
              onClick={async () => {
                setError('');
                setLoading(true);
                try {
                  // Trigger login for pre-verified mock user
                  await login('student.test@campusconnect.com', 'Password123!', false);
                } catch (err: any) {
                  setError(err.response?.data?.message || 'Login failed');
                } finally {
                  setLoading(false);
                }
              }}
              className="w-full flex items-center justify-center space-x-2 py-2.5 border border-slate-800 hover:bg-slate-900 rounded-xl text-xs font-bold text-slate-300 transition-all active:scale-[0.98]"
            >
              <span>Instant Mock Test Account SSO</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
