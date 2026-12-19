import React, { useEffect, useState } from 'react';
import api, { formatINR } from '../services/api';
import { Calendar, CheckSquare, Users, Send } from 'lucide-react';

export default function PlannerDashboard() {
  const [data, setData] = useState(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [noteText, setNoteText] = useState('');
  const [msg, setMsg] = useState('');

  const loadPlanner = () => {
    api.get('/planner/dashboard').then((res) => {
      setData(res.data.data);
      if (!selectedBookingId && res.data.data?.assignments?.[0]) {
        setSelectedBookingId(res.data.data.assignments[0]._id);
      }
    });
  };

  useEffect(() => {
    loadPlanner();
  }, []);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!selectedBookingId || !taskTitle) return;
    await api.post('/planner/tasks', { bookingId: selectedBookingId, title: taskTitle });
    setTaskTitle('');
    setMsg('Task added to customer wedding checklist.');
    loadPlanner();
  };

  const handleSendUpdate = async (bookingId) => {
    if (!noteText.trim()) return;
    await api.patch(`/planner/bookings/${bookingId}/progress`, { note: noteText });
    setNoteText('');
    setMsg('Customer notification sent.');
  };

  const assignments = data?.assignments || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <span className="text-xs uppercase tracking-[0.22em] text-[#8A6D1B] font-semibold">
          Wedding Planner Command Desk
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#4A0E1C]">
          Welcome, {data?.planner?.fullName || 'Lead Wedding Planner'}
        </h1>
      </div>

      {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-semibold">{msg}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="luxury-card rounded-2xl p-5">
          <Users className="w-5 h-5 text-[#C9A227] mb-1" />
          <span className="text-xs text-stone-500 block">Assigned Weddings</span>
          <strong className="font-editorial text-2xl text-[#4A0E1C]">{assignments.length}</strong>
        </div>
        <div className="luxury-card rounded-2xl p-5">
          <Calendar className="w-5 h-5 text-[#C9A227] mb-1" />
          <span className="text-xs text-stone-500 block">Upcoming Event Schedules</span>
          <strong className="font-editorial text-2xl text-[#4A0E1C]">{data?.timelines?.length || 0}</strong>
        </div>
        <div className="luxury-card rounded-2xl p-5">
          <CheckSquare className="w-5 h-5 text-[#C9A227] mb-1" />
          <span className="text-xs text-stone-500 block">Active Coordination Tasks</span>
          <strong className="font-editorial text-2xl text-[#4A0E1C]">{data?.tasks?.length || 0}</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-editorial text-2xl font-bold text-[#4A0E1C]">Assigned Customers & Bookings</h2>
          {assignments.length === 0 ? (
            <div className="luxury-card rounded-2xl p-6 text-sm text-stone-500">
              No weddings assigned to your desk yet. Admin can assign incoming bookings from the Admin Control Panel.
            </div>
          ) : (
            assignments.map((b) => (
              <div key={b._id} className="luxury-card rounded-2xl p-5 space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <strong className="text-sm text-[#4A0E1C]">{b.bookingCode} — {b.customerInfo?.fullName}</strong>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F3EBD8] text-[#5B0E2D] font-bold">{b.status}</span>
                </div>
                <div>{b.locationSnapshot?.cityName} • {b.weddingStartDate} • {b.guestCount} guests • Est: {formatINR(b.pricingSummary?.totalEstimatedCost)}</div>
                <div className="flex gap-2 pt-2">
                  <input
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Send progress message to couple..."
                    className="flex-1 px-3 py-1.5 rounded-lg border"
                  />
                  <button onClick={() => handleSendUpdate(b._id)} className="px-3 py-1.5 rounded-lg bg-[#5B0E2D] text-white font-bold inline-flex items-center gap-1 cursor-pointer">
                    <Send className="w-3.5 h-3.5" /> Notify
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="lg:col-span-5 luxury-card rounded-2xl p-6 space-y-4 text-xs">
          <h3 className="font-editorial text-xl font-bold text-[#4A0E1C]">Assign Coordination Task</h3>
          <form onSubmit={handleAddTask} className="space-y-3">
            <select value={selectedBookingId} onChange={(e) => setSelectedBookingId(e.target.value)} className="w-full px-3 py-2 rounded-lg border bg-white">
              <option value="">Select Assigned Wedding</option>
              {assignments.map((b) => (
                <option key={b._id} value={b._id}>{b.bookingCode} — {b.customerInfo?.fullName}</option>
              ))}
            </select>
            <input value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="Task (e.g. Confirm Baraat vintage car arrival)" className="w-full px-3 py-2 rounded-lg border" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#4A0E1C] text-[#E7C96B] font-bold cursor-pointer">
              Add Task
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
