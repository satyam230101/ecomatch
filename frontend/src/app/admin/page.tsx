'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { 
  Recycle, 
  ShieldAlert, 
  Truck, 
  FileText, 
  TrendingUp, 
  ListOrdered, 
  LogOut, 
  Check, 
  AlertTriangle, 
  Loader2, 
  PlusCircle,
  Clock,
  Mail,
  Phone,
  Key,
  Eye,
  EyeOff,
  ShieldCheck
} from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';

export default function AdminConsole() {
  const { user, logout, loading: authLoading } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'verifications' | 'events' | 'haulers' | 'businesses'>('verifications');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Admin states
  const [verifications, setVerifications] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [haulers, setHaulers] = useState<any[]>([]);
  const [businesses, setBusinesses] = useState<any[]>([]);

  // Add hauler form state
  const [haulerName, setHaulerName] = useState('');
  const [haulerContact, setHaulerContact] = useState('');
  const [haulerArea, setHaulerArea] = useState('');

  // Reset password modal state
  const [resetModal, setResetModal] = useState<{ userId: string; businessName: string; email: string } | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [showNewPw, setShowNewPw] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const hasFetched = React.useRef(false);

  const fetchAdminData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [vers, evs, hls, bizs] = await Promise.all([
        api.getAdminVerifications(),
        api.getAdminEvents(),
        api.getAdminHaulers(),
        api.getAdminBusinesses(),
      ]);
      setVerifications(vers || []);
      setEvents(evs || []);
      setHaulers(hls || []);
      setBusinesses(bizs || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (user?.role !== 'admin') {
      router.push('/dashboard');
      return;
    }
    // Guard: only fetch once per mount, not on every state change
    if (hasFetched.current) return;
    hasFetched.current = true;
    fetchAdminData();
  }, [user, authLoading]);

  const handleConfirmVerification = async (matchId: string, businessId: string) => {
    setError(null);
    setSubmitting(true);
    try {
      await api.confirmVerification(matchId, { businessId });
      await fetchAdminData();
    } catch (err: any) {
      setError(err.message || 'Failed to confirm verification');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddHauler = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!haulerName || !haulerContact || !haulerArea) {
      setError('Please fill in all fields');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await api.createAdminHauler({
        name: haulerName,
        contact: haulerContact,
        serviceArea: haulerArea,
      });
      setHaulerName('');
      setHaulerContact('');
      setHaulerArea('');
      await fetchAdminData();
    } catch (err: any) {
      setError(err.message || 'Failed to create hauler');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetModal || !newPassword) return;
    setError(null);
    setSubmitting(true);
    try {
      await api.adminResetPassword(resetModal.userId, newPassword);
      setResetSuccess(true);
      setTimeout(() => {
        setResetModal(null);
        setNewPassword('');
        setResetSuccess(false);
      }, 1800);
    } catch (err: any) {
      setError(err.message || 'Failed to reset password');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex-1 flex flex-col justify-center items-center bg-slate-950 text-slate-100 min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
      </div>
    );
  }

  return (
    <div className="flex-1 flex bg-slate-950 text-slate-100 min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-900 bg-slate-950 flex flex-col justify-between shrink-0">
        <div>
          <div className="h-16 border-b border-slate-900 px-6 flex items-center space-x-2">
            <div className="bg-emerald-500/10 p-2 rounded-lg border border-emerald-500/20">
              <Recycle className="h-5 w-5 text-emerald-400" />
            </div>
            <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
              EcoMatch
            </span>
          </div>

          <div className="p-6 border-b border-slate-900/60">
            <div className="text-sm font-semibold text-white">System Admin</div>
            <div className="text-xs text-slate-500 truncate mt-0.5">{user?.email}</div>
          </div>

          <nav className="p-4 space-y-1">
            <button
              onClick={() => setActiveTab('verifications')}
              className={`flex items-center space-x-3 w-full px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'verifications'
                  ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 border border-transparent'
              }`}
            >
              <FileText className="h-5 w-5" />
              <span>Verifications Queue</span>
            </button>
            <button
              onClick={() => setActiveTab('events')}
              className={`flex items-center space-x-3 w-full px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'events'
                  ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 border border-transparent'
              }`}
            >
              <ListOrdered className="h-5 w-5" />
              <span>Audit logs / Events</span>
            </button>
            <button
              onClick={() => setActiveTab('haulers')}
              className={`flex items-center space-x-3 w-full px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'haulers'
                  ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 border border-transparent'
              }`}
            >
              <Truck className="h-5 w-5" />
              <span>Haulers Management</span>
            </button>
            <button
              onClick={() => setActiveTab('businesses')}
              className={`flex items-center space-x-3 w-full px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'businesses'
                  ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 border border-transparent'
              }`}
            >
              <TrendingUp className="h-5 w-5" />
              <span>Registered Businesses</span>
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-slate-900">
          <button
            onClick={logout}
            className="flex items-center space-x-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/5 transition-all group"
          >
            <LogOut className="h-5 w-5 group-hover:translate-x-0.5 transition-transform" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-slate-900 bg-slate-950 flex items-center justify-between px-8">
          <h1 className="text-lg font-bold text-white uppercase tracking-wider">
            {activeTab === 'verifications' ? 'Verification Queue' : activeTab === 'events' ? 'Deal Audit Logs' : activeTab === 'haulers' ? 'Haulers Registry' : 'Business Profiles'}
          </h1>
          <div className="flex items-center space-x-4">
            <span className="text-xs text-slate-500">Marketplace Supervisor Console</span>
            <ThemeToggle className="relative top-0 right-0 z-10" />
          </div>
        </header>

        <main className="flex-1 p-8 overflow-y-auto">
          {error && (
            <div className="mb-6 bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-center space-x-3 text-red-400 text-sm">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Tab 1: Verifications Queue */}
          {activeTab === 'verifications' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Pending Evidence Approvals</h3>
              {verifications.length === 0 ? (
                <div className="bg-slate-900/20 border border-slate-900 border-dashed rounded-3xl p-12 text-center text-slate-500 text-sm">
                  Verification queue is empty. No pending business evidence uploads.
                </div>
              ) : (
                <div className="bg-slate-900/30 border border-slate-900 rounded-3xl overflow-hidden divide-y divide-slate-900">
                  {verifications.map((ver) => (
                    <div key={ver.id} className="p-6 flex items-center justify-between gap-4">
                      <div>
                        <span className="text-[10px] font-mono text-slate-500 block uppercase">VERIFICATION RECORD ID: {ver.id}</span>
                        <div className="text-sm font-semibold text-white mt-1">Match ID: {ver.matchId}</div>
                        <div className="text-xs text-slate-400 mt-0.5">Evidence Type: <span className="font-mono text-slate-300 capitalize">{ver.evidenceType}</span></div>
                        <div className="text-xs text-slate-400">Business ID: {ver.businessId}</div>
                      </div>
                      <div>
                        {!ver.confirmed ? (
                          <button
                            onClick={() => handleConfirmVerification(ver.matchId, ver.businessId)}
                            disabled={submitting}
                            className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center"
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Confirm Evidence
                          </button>
                        ) : (
                          <span className="text-xs text-emerald-400 font-bold bg-emerald-500/5 border border-emerald-500/10 px-3 py-1 rounded-full">Approved</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Audit Logs / Deal Events */}
          {activeTab === 'events' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">System Event Feed</h3>
              <div className="bg-slate-900/30 border border-slate-900 rounded-3xl overflow-hidden divide-y divide-slate-900">
                {events.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 text-sm">No events logged in the database yet.</div>
                ) : (
                  events.map((ev) => (
                    <div key={ev.id} className="p-5 flex items-start space-x-4">
                      <div className="bg-slate-950 p-2 rounded-lg border border-slate-900/60 mt-0.5">
                        <Clock className="h-4 w-4 text-emerald-400" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-bold text-white bg-slate-900 border border-slate-800 px-2 py-0.5 rounded uppercase font-mono">{ev.eventType}</span>
                          <span className="text-[10px] text-slate-500">{new Date(ev.createdAt).toLocaleString()}</span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed font-sans">{ev.description}</p>
                        <div className="text-[10px] text-slate-500 font-mono">Actor ID: {ev.actorId} | Match ID: {ev.matchId}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Tab 3: Haulers Registry */}
          {activeTab === 'haulers' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* Haulers List */}
              <div className="md:col-span-2 space-y-4">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Active Transport Partners</h3>
                {haulers.length === 0 ? (
                  <div className="bg-slate-900/20 border border-slate-900 border-dashed rounded-3xl p-12 text-center text-slate-500 text-sm">
                    No haulers registered in system.
                  </div>
                ) : (
                  <div className="bg-slate-900/30 border border-slate-900 rounded-3xl overflow-hidden divide-y divide-slate-900">
                    {haulers.map((hl) => (
                      <div key={hl.id} className="p-6">
                        <span className="text-[10px] font-mono text-slate-500 block uppercase">HAULER ID: {hl.id}</span>
                        <div className="text-sm font-bold text-white mt-1">{hl.name}</div>
                        <div className="text-xs text-slate-400 mt-1">Service Area: <span className="text-slate-300 font-medium">{hl.serviceArea}</span></div>
                        <div className="text-xs text-slate-400">Contact details: <span className="text-slate-300 font-medium">{hl.contact}</span></div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add Hauler Form */}
              <div className="bg-slate-900/40 border border-slate-900 p-6 rounded-2xl h-fit space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-900 pb-2">Add Transport Hauler</h3>
                
                <form onSubmit={handleAddHauler} className="space-y-4">
                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold mb-1">HAULER COMPANY NAME</label>
                    <input
                      type="text"
                      value={haulerName}
                      onChange={(e) => setHaulerName(e.target.value)}
                      placeholder="Waste Logistics Corp"
                      className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-xs outline-none"
                      disabled={submitting}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold mb-1">CONTACT CHANNELS</label>
                    <input
                      type="text"
                      value={haulerContact}
                      onChange={(e) => setHaulerContact(e.target.value)}
                      placeholder="dispatch@wastelog.com, 555-9011"
                      className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-xs outline-none"
                      disabled={submitting}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 font-semibold mb-1">SERVICE ZIP / AREA</label>
                    <input
                      type="text"
                      value={haulerArea}
                      onChange={(e) => setHaulerArea(e.target.value)}
                      placeholder="New York Metropolitan Area"
                      className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl px-3 py-2 text-xs outline-none"
                      disabled={submitting}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl py-2 text-xs font-semibold transition-all shadow-lg shadow-emerald-500/10 flex items-center justify-center disabled:opacity-50"
                  >
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : (
                      <>
                        <PlusCircle className="h-4 w-4 mr-2" />
                        Create Hauler
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Tab 4: Registered Businesses */}
          {activeTab === 'businesses' && (
            <div className="space-y-5">
              {/* Header */}
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-100 uppercase tracking-wider">
                  Registered SME Profiles
                </h3>
                <span className="text-sm text-slate-500">{businesses.length} account{businesses.length !== 1 ? 's' : ''}</span>
              </div>

              {businesses.length === 0 ? (
                <div className="bg-slate-900/20 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-base">
                  No businesses registered yet.
                </div>
              ) : (
                <div className="grid gap-4">
                  {businesses.map((bz) => (
                    <div
                      key={bz.id}
                      className="bg-slate-800/50 border border-slate-600 rounded-2xl p-6 flex items-start justify-between gap-6 shadow-sm hover:shadow-md transition-shadow"
                    >
                      {/* Left info */}
                      <div className="min-w-0 flex-1 space-y-3">
                        {/* Business name + type */}
                        <div>
                          <div className="text-lg font-bold text-white">{bz.name}</div>
                          <div className="mt-0.5">
                            <span className="inline-block text-xs font-semibold uppercase tracking-wide bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full capitalize">
                              {bz.type.replace('_', ' ')}
                            </span>
                          </div>
                        </div>

                        {/* Info grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6">

                          {/* Email */}
                          <div className="flex items-center gap-2">
                            <div className="shrink-0 flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                              <Mail className="h-3.5 w-3.5 text-emerald-400" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Email</div>
                              <div className="text-sm font-medium text-slate-200 truncate">{bz.email}</div>
                            </div>
                            {bz.emailVerified ? (
                              <span className="shrink-0 flex items-center gap-0.5 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                                <ShieldCheck className="h-3 w-3" /> Verified
                              </span>
                            ) : (
                              <span className="shrink-0 text-[10px] font-bold text-orange-400 bg-orange-500/10 border border-orange-500/20 px-2 py-0.5 rounded-full">
                                Unverified
                              </span>
                            )}
                          </div>

                          {/* Phone */}
                          <div className="flex items-center gap-2">
                            <div className="shrink-0 flex items-center justify-center w-7 h-7 rounded-lg bg-slate-700 border border-slate-600">
                              <Phone className="h-3.5 w-3.5 text-slate-400" />
                            </div>
                            <div>
                              <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Phone</div>
                              <div className="text-sm font-medium text-slate-200">{bz.phone}</div>
                            </div>
                          </div>

                          {/* Address */}
                          <div className="flex items-start gap-2 sm:col-span-2">
                            <div className="shrink-0 flex items-center justify-center w-7 h-7 rounded-lg bg-slate-700 border border-slate-600 mt-0.5">
                              <span className="text-[10px] text-slate-400">📍</span>
                            </div>
                            <div className="min-w-0">
                              <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Address</div>
                              <div className="text-sm font-medium text-slate-200">{bz.address}</div>
                            </div>
                          </div>
                        </div>

                        {/* IDs footer */}
                        <div className="pt-1 border-t border-slate-700/50 flex flex-wrap gap-x-6 gap-y-1">
                          <div className="text-[11px] font-mono text-slate-400">BIZ ID: {bz.id}</div>
                          <div className="text-[11px] font-mono text-slate-400">USER ID: {bz.userId}</div>
                        </div>
                      </div>

                      {/* Reset Password button */}
                      <button
                        type="button"
                        onClick={() => {
                          setResetModal({ userId: bz.userId, businessName: bz.name, email: bz.email });
                          setNewPassword('');
                          setShowNewPw(false);
                          setResetSuccess(false);
                        }}
                        className="shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500/10 border border-orange-500/30 text-orange-400 hover:bg-orange-500/20 text-sm font-semibold transition-all shadow-sm"
                      >
                        <Key className="h-4 w-4" />
                        Reset Password
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Reset Password Modal */}
      {resetModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setResetModal(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-sm bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-[1px] bg-gradient-to-r from-transparent via-orange-500 to-transparent" />

            <div className="flex items-center gap-3 mb-4">
              <div className="bg-orange-500/10 p-2 rounded-xl border border-orange-500/20">
                <Key className="h-5 w-5 text-orange-400" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">Reset Password</div>
                <div className="text-xs text-slate-400">{resetModal.businessName}</div>
              </div>
            </div>

            <div className="mb-4 bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <span className="text-xs font-mono text-slate-300">{resetModal.email}</span>
            </div>

            {resetSuccess ? (
              <div className="flex flex-col items-center justify-center py-6 gap-3">
                <div className="bg-emerald-500/10 p-3 rounded-full border border-emerald-500/20">
                  <Check className="h-8 w-8 text-emerald-400" />
                </div>
                <span className="text-sm font-semibold text-emerald-400">Password reset successfully</span>
              </div>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPw ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 8 characters"
                      minLength={8}
                      required
                      autoFocus
                      className="w-full bg-slate-950 border border-slate-800 focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/30 rounded-xl px-4 py-2.5 pr-10 text-sm placeholder-slate-600 transition-all outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPw((p) => !p)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-200"
                    >
                      {showNewPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setResetModal(null)}
                    className="flex-1 py-2 rounded-xl border border-slate-700 text-slate-400 hover:text-slate-200 text-xs font-semibold transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || newPassword.length < 8}
                    className="flex-1 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Set New Password'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
