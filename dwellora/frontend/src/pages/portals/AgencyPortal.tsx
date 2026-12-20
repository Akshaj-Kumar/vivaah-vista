import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ShieldCheck, UserPlus, Users } from 'lucide-react';
import { DashboardShell } from '../../components/DashboardShell';
import { api } from '../../lib/api';

const NAV = [
  { to: '/agency/dashboard', label: 'Agency Overview' },
  { to: '/agency/staff', label: 'Security Staff Roster' },
  { to: '/agency/contracts', label: 'Contracts & Renewals' },
  { to: '/agency/deployments', label: 'Deployments & Attendance' },
];

export const AgencyPortal: React.FC<{ section: 'overview' | 'staff' | 'contracts' | 'deployments' }> = ({ section }) => {
  const [staffForm, setStaffForm] = useState({
    fullName: '',
    mobile: '',
    gender: 'Male',
    roleType: 'Residential Guard',
    shiftPreference: '12_hour',
    city: 'Bengaluru',
    monthlySalaryINR: 19500,
    psaraTrained: true,
    armsLicenseRequired: false,
  });
  const [msg, setMsg] = useState('');

  const { data: dash, refetch } = useQuery({
    queryKey: ['agency-dashboard'],
    queryFn: async () => (await api.get('/agency/dashboard')).data,
  });

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/agency/staff', staffForm);
    setStaffForm({ ...staffForm, fullName: '', mobile: '' });
    setMsg('Security personnel added. Police & identity verification pending Admin review.');
    refetch();
  };

  const handleDeployFirstAvailable = async (contractId: string) => {
    const available = (dash?.staff || []).filter((s: { availabilityStatus: string }) => s.availabilityStatus === 'available');
    if (available.length === 0) {
      setMsg('No available staff in roster. Register new guards first.');
      return;
    }
    await api.patch(`/agency/contracts/${contractId}/deploy`, {
      personnelIds: [available[0]._id],
      status: 'active',
    });
    setMsg(`Deployed ${available[0].fullName} to contract.`);
    refetch();
  };

  const handleMarkAttendance = async (personnelId: string, contractId: string) => {
    await api.post('/agency/attendance', {
      personnelId,
      contractId,
      date: new Date().toISOString().split('T')[0],
      shift: '12_hour',
      status: 'present',
    });
    setMsg('Attendance logged as Present.');
    refetch();
  };

  const stats = dash?.stats || {};
  const agency = dash?.agency;

  return (
    <DashboardShell title={agency?.companyName || 'Security Agency Portal'} subtitle="Security Agency & Staffing" navItems={NAV}>
      {msg && <div className="p-3 rounded-xl bg-[#16A36A]/15 text-[#16A36A] text-xs font-bold">{msg}</div>}

      {agency && (
        <div className="rounded-2xl bg-[#101B2B] text-white p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#C8A56A]" />
            <span>
              PSARA License: <strong>{agency.psaraLicense?.licenseNumber || 'Pending Submission'}</strong> (
              {agency.psaraLicense?.verified ? 'Verified' : 'Unverified / Pending Admin Review'})
            </span>
          </div>
          <span className="px-3 py-1 rounded-full bg-white/10 font-bold uppercase">{agency.verificationStatus}</span>
        </div>
      )}

      {section === 'overview' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            { label: 'Total Security Staff', value: stats.totalStaff ?? 0 },
            { label: 'Available Guards', value: stats.availableStaff ?? 0 },
            { label: 'Deployed Staff', value: stats.deployedStaff ?? 0 },
            { label: 'Active Contracts', value: stats.activeContracts ?? 0 },
            { label: 'Monthly Contract Billing', value: `₹${(stats.monthlyContractRevenueINR ?? 0).toLocaleString('en-IN')}` },
            { label: 'Monthly Staff Payroll', value: `₹${(stats.monthlyPayrollINR ?? 0).toLocaleString('en-IN')}` },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">{s.label}</div>
              <div className="text-2xl font-extrabold mt-1">{s.value}</div>
            </div>
          ))}
        </div>
      )}

      {section === 'staff' && (
        <div className="space-y-6">
          <form onSubmit={handleAddStaff} className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <h2 className="font-bold text-base flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-[#C8A56A]" /> Register Guard / Bouncer / Supervisor
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input required value={staffForm.fullName} onChange={(e) => setStaffForm({ ...staffForm, fullName: e.target.value })} placeholder="Full Name" className="p-2.5 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
              <input required value={staffForm.mobile} onChange={(e) => setStaffForm({ ...staffForm, mobile: e.target.value })} placeholder="Mobile Number" className="p-2.5 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
              <select value={staffForm.roleType} onChange={(e) => setStaffForm({ ...staffForm, roleType: e.target.value })} className="p-2.5 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm">
                {['Residential Guard', 'Commercial Guard', 'Society Security', 'Armed Guard', 'Unarmed Guard', 'Bouncer', 'VIP Personal Security', 'Bodyguard', 'Security Supervisor', 'CCTV Monitoring', 'Gate Management'].map((rt) => (
                  <option key={rt} value={rt}>{rt}</option>
                ))}
              </select>
              <select value={staffForm.gender} onChange={(e) => setStaffForm({ ...staffForm, gender: e.target.value })} className="p-2.5 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm">
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              <input required value={staffForm.city} onChange={(e) => setStaffForm({ ...staffForm, city: e.target.value })} placeholder="City" className="p-2.5 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
              <input required type="number" value={staffForm.monthlySalaryINR} onChange={(e) => setStaffForm({ ...staffForm, monthlySalaryINR: Number(e.target.value) })} placeholder="Monthly Salary" className="p-2.5 rounded-xl bg-[#F5F6F8] dark:bg-slate-800 text-sm" />
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#101B2B] text-white text-xs font-bold cursor-pointer">
              Add Security Personnel
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(dash?.staff || []).map((st: {
              _id: string;
              fullName: string;
              roleType: string;
              gender: string;
              city: string;
              availabilityStatus: string;
              policeVerificationStatus: string;
              monthlySalaryINR: number;
            }) => (
              <div key={st._id} className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-4 text-xs space-y-1.5">
                <div className="flex justify-between font-bold text-sm">
                  <span>{st.fullName}</span>
                  <span className="text-[#C8A56A] uppercase text-[11px]">{st.availabilityStatus}</span>
                </div>
                <div className="text-slate-500">{st.roleType} • {st.gender} • {st.city}</div>
                <div className="flex justify-between pt-1">
                  <span>Police Check: <strong className="uppercase">{st.policeVerificationStatus}</strong></span>
                  <span>Payroll: ₹{st.monthlySalaryINR}/mo</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'contracts' && (
        <div className="space-y-4">
          <h2 className="text-xl font-extrabold">Security Contracts & Client Management</h2>
          {(dash?.contracts || []).map((c: {
            _id: string;
            contractNumber: string;
            title: string;
            propertyAddress: string;
            city: string;
            guardCount: number;
            shiftType: string;
            monthlyBillingINR: number;
            status: string;
            assignedPersonnelIds: Array<{ _id: string; fullName: string }>;
            replacementRequests?: Array<{ reason: string; urgency: string; status: string }>;
          }) => (
            <div key={c._id} className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <div className="text-xs font-mono text-[#C8A56A] font-bold">{c.contractNumber}</div>
                  <h3 className="font-bold text-base">{c.title}</h3>
                  <div className="text-xs text-slate-500">{c.propertyAddress}, {c.city} • {c.guardCount} Guard(s) • {c.shiftType}</div>
                </div>
                <div className="text-right">
                  <span className="px-3 py-1 rounded-full bg-[#101B2B] text-white text-xs font-bold uppercase">{c.status}</span>
                  <div className="font-extrabold mt-1">₹{c.monthlyBillingINR?.toLocaleString('en-IN')}/mo</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold flex items-center gap-1"><Users className="w-3.5 h-3.5 text-[#C8A56A]" /> Deployed: {c.assignedPersonnelIds?.map((p) => p.fullName).join(', ') || 'None'}</span>
                <button
                  type="button"
                  onClick={() => handleDeployFirstAvailable(c._id)}
                  className="px-3 py-1.5 rounded-lg bg-[#16A36A] text-white font-bold cursor-pointer"
                >
                  Deploy Available Guard
                </button>
                {c.assignedPersonnelIds?.[0] && (
                  <button
                    type="button"
                    onClick={() => handleMarkAttendance(c.assignedPersonnelIds[0]._id, c._id)}
                    className="px-3 py-1.5 rounded-lg bg-[#101B2B] text-white font-bold cursor-pointer"
                  >
                    Log Shift Attendance
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {section === 'deployments' && (
        <div className="rounded-2xl bg-white dark:bg-[#152236] border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <h2 className="font-bold text-lg">Shift Deployments & Attendance Log</h2>
          {(dash?.attendance || []).length === 0 ? (
            <p className="text-sm text-slate-500">No attendance logs recorded yet. Log attendance from Contracts.</p>
          ) : (
            (dash?.attendance || []).map((a: { _id: string; date: string; shift: string; status: string; personnelId?: { fullName: string }; contractId?: { contractNumber: string } }) => (
              <div key={a._id} className="p-3 rounded-xl bg-[#F5F6F8] dark:bg-[#101B2B] flex justify-between text-xs">
                <span>{a.personnelId?.fullName} • {a.contractId?.contractNumber} ({a.shift})</span>
                <span className="font-bold uppercase text-[#16A36A]">{a.status} ({new Date(a.date).toLocaleDateString('en-IN')})</span>
              </div>
            ))
          )}
        </div>
      )}
    </DashboardShell>
  );
};
