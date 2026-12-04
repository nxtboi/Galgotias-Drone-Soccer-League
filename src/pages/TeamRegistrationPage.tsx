import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { GcdisLogo } from '../components/GcdisLogo';
import { GDSL_TOURNAMENT_INFO } from '../data/droneSoccerData';
import {
  saveRegisteredTeam,
  setCurrentSession,
  RegisteredTeamProfile,
  getDivisionFee,
} from '../data/teamAuthData';
import { syncTeamToSheet } from '../services/googleSheetsService';
import { clearAuthToken } from '../services/apiClient';
import {
  GoogleSignInButton,
  getPendingGoogleSignup,
  type PendingGoogleSignup,
} from '../components/GoogleSignInButton';
import { REGISTRATION_OPEN } from '../config/registration';

export interface TeamRegistrationPageProps {
  onNavigate: (tab: string) => void;
  onRegisterSuccess?: (team: RegisteredTeamProfile) => void;
  /** A leader who already has a team signed in with Google from this page. */
  onLoginSuccess?: (team: RegisteredTeamProfile) => void;
}

export const TeamRegistrationPage: React.FC<TeamRegistrationPageProps> = ({
  onNavigate,
  onRegisterSuccess,
  onLoginSuccess,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  // Team leader verified with Google (captain email locked to the Google address)
  const [googleLeader, setGoogleLeader] = useState<PendingGoogleSignup | null>(() => getPendingGoogleSignup());
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [formData, setFormData] = useState({
    teamName: '',
    institution: '',
    city: '',
    state: '',
    division: 'Class 40 (400mm Heavy Sphere)',
    captainName: getPendingGoogleSignup()?.profile.name || '',
    captainEmail: getPendingGoogleSignup()?.profile.email || '',
    captainPhone: '',
    password: '',
    confirmPassword: '',
    strikerPilot: '',
    goalkeeper: '',
    defender1: '',
    defender2: '',
    pitMechanic: '',
    droneModel: '',
    controlProtocol: 'ELRS 2.4GHz',
    vtxBand: '5.8GHz Raceband (Locked Channels)',
    failsafeAgreed: true,
  });

  const [generatedPass, setGeneratedPass] = useState<{
    teamId: string;
    qrSeed: string;
    registeredAt: string;
    slot: string;
  } | null>(null);

  const [createdProfile, setCreatedProfile] = useState<RegisteredTeamProfile | null>(null);
  const [, setSheetSyncStatus] = useState<{
    synced: boolean;
    url?: string;
    loading: boolean;
    message?: string;
    error?: string;
  }>({ synced: false, loading: false });

  const selectedFee = getDivisionFee(formData.division);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'password' || name === 'confirmPassword') {
      setPasswordError('');
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNextStep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      if (formData.password.trim().length < 6) {
        setPasswordError('Password must be at least 6 characters long.');
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setPasswordError('Passwords do not match. Please re-enter your confirmation password.');
        return;
      }
      setPasswordError('');
    }
    if (step < 3) {
      setStep((prev) => (prev + 1) as 2 | 3);
      window.scrollTo({ top: 100, behavior: 'smooth' });
    } else {
      if (isSubmitting) return;
      const regDateStr = new Date().toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });

      const divisionFormatted = formData.division.includes('20')
        ? 'Class 20 (200mm)'
        : 'Class 40 (400mm)';
      const feeInfo = getDivisionFee(divisionFormatted);

      const buildProfile = (teamId: string): RegisteredTeamProfile => ({
        teamId,
        accessCode: formData.password.trim(),
        teamName: formData.teamName || 'Galgotias Aerial Squad',
        institution: formData.institution || 'Galgotias University',
        city: formData.city || 'Greater Noida',
        state: formData.state || 'Uttar Pradesh',
        division: divisionFormatted,
        captainName: formData.captainName || 'Team Captain',
        captainEmail: formData.captainEmail || 'captain@gdsl.in',
        captainPhone: formData.captainPhone || '+91 98123 45678',
        strikerPilot: formData.strikerPilot || 'Striker Pilot',
        goalkeeper: formData.goalkeeper || 'Goalkeeper Pilot',
        defender1: formData.defender1 || 'Defender 1',
        defender2: formData.defender2 || 'Defender 2',
        pitMechanic: formData.pitMechanic || 'Pit Mechanic',
        droneModel: formData.droneModel || 'AeroSphere 400 Pro',
        controlProtocol: formData.controlProtocol,
        vtxBand: formData.vtxBand,
        failsafeAgreed: formData.failsafeAgreed,
        registeredAt: regDateStr,
        allocatedPit: 'Arena Cage 1 · Scrutineering Bay 04',
        scrutineeringStatus: 'PENDING_ON_SITE',
        paymentInfo: {
          receiptNo: 'PENDING',
          amount: feeInfo.formatted,
          status: 'PENDING',
          transactionId: 'PENDING',
          paymentMode: 'Pending Dashboard Checkout',
          paidAt: 'Awaiting Fee Payment',
          currency: 'INR',
        },
      });

      // Save to the server FIRST. The success screen only appears once the team is really in
      // the server roster (and therefore the Excel sheet). If the random Team ID is already
      // taken, a new one is tried automatically.
      setIsSubmitting(true);
      setSubmitError(null);
      clearAuthToken(); // the server issues this new team's session token
      let newProfile: RegisteredTeamProfile | null = null;
      let syncResult: Awaited<ReturnType<typeof syncTeamToSheet>> | null = null;
      for (let attempt = 0; attempt < 5 && !syncResult; attempt++) {
        const candidate = buildProfile(`GDSL-26-T${Math.floor(1000 + Math.random() * 9000)}`);
        try {
          syncResult = await syncTeamToSheet(candidate);
          newProfile = candidate;
        } catch (err: any) {
          if (err?.code === 'TEAM_ID_TAKEN') continue;
          setSubmitError(err?.message || 'Registration could not be saved. Please try again.');
          setIsSubmitting(false);
          return;
        }
      }
      setIsSubmitting(false);
      if (!newProfile || !syncResult) {
        setSubmitError('Registration could not be saved. Please try again.');
        return;
      }

      setGeneratedPass({
        teamId: newProfile.teamId,
        qrSeed: `https://gcdis.galgotias.edu/pass/${newProfile.teamId}`,
        registeredAt: regDateStr,
        slot: 'Arena Cage 1 · Scrutineering Bay 04',
      });
      saveRegisteredTeam(newProfile);
      setCurrentSession(newProfile);
      setCreatedProfile(newProfile);
      if (onRegisterSuccess) {
        onRegisterSuccess(newProfile);
      }
      setSheetSyncStatus({
        synced: true,
        url: syncResult.spreadsheetUrl,
        loading: false,
        message: syncResult.message,
      });

      setStep(4);
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
      });
      window.scrollTo({ top: 100, behavior: 'smooth' });
    }
  };

  return (
    <div className="relative z-20 min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-12 bg-white/80">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Title */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-900 px-4 py-1.5 rounded-full text-xs font-mono font-bold uppercase tracking-wider border border-amber-300 shadow-xs">
            <span className="text-sm">🏆</span>
            <span>COMPETING FOR ₹2,00,000 CHAMPIONSHIP PRIZE POOL</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-sans font-black text-blue-950 uppercase tracking-tight">
            OFFICIAL TEAM REGISTRATION
          </h1>
          <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto">
            Submit your university squad roster and drone specifications to battle for the <strong className="text-blue-950">₹2,00,000 Cash Purse</strong> (D-40 Champion: <strong className="text-amber-600">₹41,000</strong> · D-20 Champion: <strong className="text-emerald-600">₹31,000</strong>) alongside national rolling championship trophies and medals.
          </p>
        </div>

        {/* Progress Stepper (Only for Steps 1-3) */}
        {step < 4 && (
          <div className="flex items-center justify-between max-w-xl mx-auto border-b border-blue-200 pb-6">
            <div className="flex items-center gap-2">
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold ${
                  step >= 1 ? 'bg-blue-900 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                1
              </span>
              <span className="text-xs font-sans font-bold text-blue-950 uppercase hidden sm:inline">
                Team Info
              </span>
            </div>
            <div className="flex-1 h-0.5 bg-blue-100 mx-3" />
            <div className="flex items-center gap-2">
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold ${
                  step >= 2 ? 'bg-blue-900 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                2
              </span>
              <span className="text-xs font-sans font-bold text-blue-950 uppercase hidden sm:inline">
                Pilot Roster
              </span>
            </div>
            <div className="flex-1 h-0.5 bg-blue-100 mx-3" />
            <div className="flex items-center gap-2">
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold ${
                  step >= 3 ? 'bg-blue-900 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                3
              </span>
              <span className="text-xs font-sans font-bold text-blue-950 uppercase hidden sm:inline">
                Cage Specs
              </span>
            </div>
          </div>
        )}

        {/* REGISTRATIONS CLOSED NOTICE (switch: src/config/registration.ts) */}
        {!REGISTRATION_OPEN && step < 4 && (
          <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-12 shadow-xl text-center max-w-3xl mx-auto space-y-6">
            <div className="w-16 h-16 mx-auto rounded-full bg-red-100 border border-red-300 flex items-center justify-center text-red-600 text-2xl font-bold">
              🔒
            </div>
            <div className="space-y-3">
              <span className="inline-block bg-red-50 text-red-700 px-4 py-1.5 rounded-full text-xs font-mono font-bold uppercase tracking-wider border border-red-200">
                Deadline Passed · Dec 03, 2026
              </span>
              <h2 className="text-2xl sm:text-4xl font-sans font-black text-blue-950 uppercase tracking-tight">
                REGISTRATIONS ARE NOW CLOSED
              </h2>
              <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
                Online registration for the Galgotias Drone Soccer League (GDSL 2026) officially closed on <strong className="text-blue-950">December 03, 2026</strong>. All 32 collegiate squad slots have reached full capacity.
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="px-6 py-3 rounded-xl bg-blue-900 text-white font-sans font-bold text-xs uppercase tracking-wider hover:bg-blue-800 transition-all cursor-pointer shadow-md"
              >
                Sign In to Squad Dashboard →
              </button>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="px-6 py-3 rounded-xl bg-slate-100 text-slate-700 font-sans font-bold text-xs uppercase tracking-wider hover:bg-slate-200 transition-all cursor-pointer"
              >
                View Tournament Overview
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="px-6 py-3 rounded-xl bg-slate-100 text-slate-700 font-sans font-bold text-xs uppercase tracking-wider hover:bg-slate-200 transition-all cursor-pointer"
              >
                Contact Secretariat
              </button>
            </div>
          </div>
        )}

        {REGISTRATION_OPEN && step === 1 && (
          <form
            onSubmit={handleNextStep}
            className="bg-white border border-blue-200 rounded-3xl p-6 sm:p-10 shadow-xs text-left space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-blue-100 pb-3">
              <h2 className="text-xl font-sans font-black text-blue-950 uppercase">
                STEP 1: SQUAD &amp; INSTITUTION DETAILS
              </h2>
              <span className="text-xs font-mono font-bold text-emerald-400">
                Selected Fee: {selectedFee.formatted} ({selectedFee.code})
              </span>
            </div>

            {/* Team leader: Continue with Google (shown only when Google sign-in is configured) */}
            {googleLeader ? (
              <p className="text-xs font-sans text-slate-600">
                Signed in with Google as <strong className="text-blue-950">{googleLeader?.profile?.email || ''}</strong> (team leader).
              </p>
            ) : (
              <GoogleSignInButton
                caption="Team leaders only. Your verified Google email becomes the captain email; add your members in the next step."
                onSignedIn={(team) => onLoginSuccess?.(team)}
                onNewLeader={(signup) => {
                  setGoogleError(null);
                  setGoogleLeader(signup);
                  setFormData((prev) => ({
                    ...prev,
                    captainName: prev.captainName || signup.profile.name,
                    captainEmail: signup.profile.email,
                  }));
                }}
                onError={setGoogleError}
              />
            )}
            {googleError && (
              <p role="alert" className="text-xs font-sans font-bold text-red-600">
                {googleError}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-mono font-bold text-slate-700 uppercase mb-1">
                  Team Name *
                </label>
                <input
                  required
                  type="text"
                  name="teamName"
                  placeholder="e.g. Galgotias Aero Hawks"
                  value={formData.teamName}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-blue-200 font-sans text-sm text-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-700 uppercase mb-1">
                  University / College *
                </label>
                <input
                  required
                  type="text"
                  name="institution"
                  placeholder="e.g. Galgotias University"
                  value={formData.institution}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-blue-200 font-sans text-sm text-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-700 uppercase mb-1">
                  City &amp; State *
                </label>
                <input
                  required
                  type="text"
                  name="city"
                  placeholder="e.g. Greater Noida, Uttar Pradesh"
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-blue-200 font-sans text-sm text-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-700 uppercase mb-1">
                  Drone Soccer Division &amp; Entry Fee *
                </label>
                <select
                  name="division"
                  value={formData.division}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-blue-200 bg-white font-sans text-sm text-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Class 40 (400mm Heavy Sphere)">
                    Class 40 / D-40 (400mm Sphere · ₹2,000 Registration Fee · ₹93,000 Pool)
                  </option>
                  <option value="Class 20 (200mm Varsity Sphere)">
                    Class 20 / D-20 (200mm Sphere · ₹1,500 Registration Fee · ₹73,000 Pool)
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-700 uppercase mb-1">
                  Team Captain Name *
                </label>
                <input
                  required
                  type="text"
                  name="captainName"
                  placeholder="Full name"
                  value={formData.captainName}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-blue-200 font-sans text-sm text-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-700 uppercase mb-1">
                  Captain Email Address *
                </label>
                <input
                  required
                  type="email"
                  name="captainEmail"
                  placeholder="captain@university.edu"
                  value={formData.captainEmail}
                  onChange={handleChange}
                  readOnly={Boolean(googleLeader)}
                  className="w-full px-4 py-2.5 rounded-xl border border-blue-200 font-sans text-sm text-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-mono font-bold text-slate-700 uppercase mb-1">
                  Captain Mobile / WhatsApp Number *
                </label>
                <input
                  required
                  type="tel"
                  name="captainPhone"
                  placeholder="+91 98123 45678"
                  value={formData.captainPhone}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-blue-200 font-sans text-sm text-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-mono font-bold text-slate-700 uppercase">
                    Create Squad Password *
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-[11px] font-mono font-bold text-blue-700 hover:text-blue-900 uppercase cursor-pointer"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <input
                  required
                  minLength={6}
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Min. 6 characters for Squad Login"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  className="w-full px-4 py-2.5 rounded-xl border border-blue-200 font-sans text-sm text-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-700 uppercase mb-1">
                  Confirm Squad Password *
                </label>
                <input
                  required
                  minLength={6}
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  className="w-full px-4 py-2.5 rounded-xl border border-blue-200 font-sans text-sm text-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {passwordError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-mono font-bold text-red-700">
                {passwordError}
              </div>
            )}

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                className="px-8 py-3 rounded-full bg-blue-900 hover:bg-blue-950 text-white font-sans font-bold text-xs uppercase tracking-wider transition-all shadow-xs cursor-pointer"
              >
                Continue to Pilot Roster →
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: PILOT ROSTER */}
        {step === 2 && (
          <form
            onSubmit={handleNextStep}
            className="bg-white border border-blue-200 rounded-3xl p-6 sm:p-10 shadow-xs text-left space-y-6"
          >
            <h2 className="text-xl font-sans font-black text-blue-950 uppercase border-b border-blue-100 pb-3">
              STEP 2: GCDIS 5-PLAYER FLYING ROSTER &amp; POSITIONS
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200">
                <label className="block text-xs font-mono font-black text-emerald-950 uppercase mb-1">
                  No.1 Striker Pilot (Green LED + Tag) *
                </label>
                <span className="text-[10px] text-slate-500 block mb-2">
                  The primary attacking pilot authorized to score through the goal hoop.
                </span>
                <input
                  required
                  type="text"
                  name="strikerPilot"
                  placeholder="Pilot name (e.g. Aarav Sharma)"
                  value={formData.strikerPilot}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-xl border border-emerald-200 bg-white font-sans text-sm text-blue-950 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="bg-pink-50/60 p-4 rounded-2xl border border-pink-200">
                <label className="block text-xs font-mono font-black text-pink-950 uppercase mb-1">
                  No.2 Guide Pilot (Pink LED + Tag) *
                </label>
                <span className="text-[10px] text-slate-500 block mb-2">
                  Protects Striker and authorized for in-game Striker substitution.
                </span>
                <input
                  required
                  type="text"
                  name="defender1"
                  placeholder="Pilot name (e.g. Ananya Sen)"
                  value={formData.defender1}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-xl border border-pink-200 bg-white font-sans text-sm text-blue-950 focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>

              <div className="bg-sky-50/60 p-4 rounded-2xl border border-sky-200">
                <label className="block text-xs font-mono font-bold text-sky-950 uppercase mb-1">
                  No.3 Libero (SkyBlue LED · Front Defender) *
                </label>
                <span className="text-[10px] text-slate-500 block mb-2">
                  Hits opponent Guide and Striker in front of the goal.
                </span>
                <input
                  required
                  type="text"
                  name="defender2"
                  placeholder="Pilot name (e.g. Vikramaditya Rao)"
                  value={formData.defender2}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-xl border border-sky-200 bg-white font-sans text-sm text-blue-950 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200">
                <label className="block text-xs font-mono font-bold text-amber-950 uppercase mb-1">
                  No.4 Sweeper (Yellow LED · Rear Defender) *
                </label>
                <span className="text-[10px] text-slate-500 block mb-2">
                  Blocks opponent Striker goal approach in mid-court.
                </span>
                <input
                  required
                  type="text"
                  name="captainName"
                  placeholder="Pilot name (e.g. Raghav Joshi)"
                  value={formData.captainName}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-xl border border-amber-200 bg-white font-sans text-sm text-blue-950 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-300">
                <label className="block text-xs font-mono font-black text-slate-950 uppercase mb-1">
                  No.5 Keeper (White LED · Goal Defender) *
                </label>
                <span className="text-[10px] text-slate-500 block mb-2">
                  Guards the circular hoop and defends 1-on-1 penalty kicks.
                </span>
                <input
                  required
                  type="text"
                  name="goalkeeper"
                  placeholder="Pilot name (e.g. Rohan Verma)"
                  value={formData.goalkeeper}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-xl border border-slate-300 bg-white font-sans text-sm text-blue-950 focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
              </div>

              <div className="bg-blue-50/40 p-4 rounded-2xl border border-blue-200">
                <label className="block text-xs font-mono font-bold text-blue-950 uppercase mb-1">
                  Pit Mechanic / Battery Technician *
                </label>
                <span className="text-[10px] text-slate-500 block mb-2">
                  Performs 5-minute inter-set battery swaps and cage repairs.
                </span>
                <input
                  required
                  type="text"
                  name="pitMechanic"
                  placeholder="Technician name"
                  value={formData.pitMechanic}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-xl border border-blue-200 bg-white font-sans text-sm text-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-6 py-2.5 rounded-full border border-slate-300 text-slate-700 font-sans font-bold text-xs uppercase cursor-pointer"
              >
                ← Back
              </button>
              <button
                type="submit"
                className="px-8 py-3 rounded-full bg-blue-900 hover:bg-blue-950 text-white font-sans font-bold text-xs uppercase tracking-wider transition-all shadow-xs cursor-pointer"
              >
                Continue to Drone Specs →
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: DRONE CAGE & RADIO SPECIFICATIONS */}
        {step === 3 && (
          <form
            onSubmit={handleNextStep}
            className="bg-white border border-blue-200 rounded-3xl p-6 sm:p-10 shadow-xs text-left space-y-6"
          >
            <h2 className="text-xl font-sans font-black text-blue-950 uppercase border-b border-blue-100 pb-3">
              STEP 3: DRONE HARDWARE &amp; SAFETY DECLARATION
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-mono font-bold text-slate-700 uppercase mb-1">
                  Drone / Exoskeleton Frame Model *
                </label>
                <input
                  required
                  type="text"
                  name="droneModel"
                  placeholder="e.g. HawkSphere 400X Carbon / Skyball V3"
                  value={formData.droneModel}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-blue-200 font-sans text-sm text-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-700 uppercase mb-1">
                  Radio Control Protocol *
                </label>
                <select
                  name="controlProtocol"
                  value={formData.controlProtocol}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-blue-200 bg-white font-sans text-sm text-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ELRS 2.4GHz">ExpressLRS 2.4GHz (Packet Rate 250Hz)</option>
                  <option value="TBS Crossfire 868/915MHz">TBS Crossfire (868/915MHz)</option>
                  <option value="FrSky 2.4GHz ACCST">FrSky ACCESS / ACCST 2.4GHz</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-700 uppercase mb-1">
                  Video Transmission Band *
                </label>
                <select
                  name="vtxBand"
                  value={formData.vtxBand}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-blue-200 bg-white font-sans text-sm text-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="5.8GHz Raceband">5.8GHz Analog Raceband (R1 - R8)</option>
                  <option value="HDZero 5.8GHz">HDZero Low Latency Digital</option>
                  <option value="Walksnail Avatar HD">Walksnail Avatar HD Race Mode</option>
                </select>
              </div>

              <div className="flex items-center gap-3 pt-4 sm:pt-6">
                <input
                  required
                  type="checkbox"
                  id="failsafeAgreed"
                  checked={formData.failsafeAgreed}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, failsafeAgreed: e.target.checked }))
                  }
                  className="w-5 h-5 rounded text-blue-900 border-blue-300 focus:ring-blue-500"
                />
                <label htmlFor="failsafeAgreed" className="text-xs text-slate-700 font-medium">
                  We confirm our drones have an automatic throttle-kill failsafe within 1.0 second of signal loss and 360° LED identification.
                </label>
              </div>
            </div>

            {/* Fee Notice Box */}
            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="font-bold text-blue-950 block uppercase">
                  Next Step: Access Squad Dashboard &amp; Review Roster
                </span>
                <span className="text-slate-600">
                  Your squad account will be created now. Access your Squad Dashboard to view your official pass, download documents, and submit verification details.
                </span>
              </div>
              <div className="font-mono font-bold text-base text-blue-950 shrink-0">
                Division: {selectedFee.code} ({selectedFee.formatted})
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-6 py-2.5 rounded-full border border-slate-300 text-slate-700 font-sans font-bold text-xs uppercase cursor-pointer"
              >
                ← Back
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-8 py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-sans font-black text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer"
              >
                {isSubmitting ? 'SAVING REGISTRATION…' : <>SUBMIT REGISTRATION &amp; PROCEED TO DASHBOARD →</>}
              </button>
            </div>
            {submitError && (
              <p role="alert" className="text-xs font-sans font-bold text-red-600 text-right">
                {submitError}
              </p>
            )}
          </form>
        )}

        {/* STEP 4: REGISTRATION RECORDED — PROCEED TO DASHBOARD */}
        {step === 4 && generatedPass && createdProfile && (
          <div className="space-y-6">
            <div className="max-w-2xl mx-auto bg-white border border-blue-200 rounded-3xl p-8 sm:p-10 shadow-xl text-left space-y-6">
              <div className="flex items-center justify-between border-b border-blue-100 pb-4">
                <div className="flex items-center gap-3">
                  <GcdisLogo size="md" showWordmark={false} />
                  <div>
                    <span className="text-xs font-mono font-bold text-emerald-600 uppercase block">
                      STEP 4 OF 4 · REGISTRATION RECORDED
                    </span>
                    <h3 className="font-sans font-black text-lg uppercase text-blue-950">
                      SQUAD ACCOUNT CREATED
                    </h3>
                  </div>
                </div>
                <span className="font-mono text-sm font-black text-blue-950 bg-blue-50 px-3 py-1 rounded border border-blue-200">
                  {generatedPass.teamId}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Your squad <strong>{createdProfile.teamName}</strong> has been registered for{' '}
                <strong>{createdProfile.division}</strong>. Access your Squad Dashboard to inspect your squad dossier, download documents, and view allocated pit bay credentials.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 block font-mono uppercase text-[10px]">Assigned Team ID</span>
                  <span className="font-mono font-bold text-blue-950 text-sm">{createdProfile.teamId}</span>
                </div>
                <div>
                  <span className="text-slate-500 block font-mono uppercase text-[10px]">Squad Account Password</span>
                  <span className="font-mono font-bold text-blue-950 text-sm">{createdProfile.accessCode}</span>
                </div>
                <div>
                  <span className="text-slate-500 block font-mono uppercase text-[10px]">Division Allocated</span>
                  <span className="font-mono font-bold text-blue-950 text-sm">
                    {createdProfile.division.includes('20') ? 'Class 20 (D-20)' : 'Class 40 (D-40)'}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-sans font-black text-xs uppercase tracking-wider transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>OPEN SQUAD DASHBOARD &amp; VIEW DOSSIER →</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default TeamRegistrationPage;
