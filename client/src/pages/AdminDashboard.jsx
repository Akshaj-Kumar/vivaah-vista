import React, { useEffect, useState } from 'react';
import api, { formatINR } from '../services/api';
import VerificationBadge from '../components/VerificationBadge';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  ShieldCheck,
  Building2,
  Globe2,
  CalendarCheck,
  Sliders,
  Users,
  FileText,
  Plus,
  Trash2,
} from 'lucide-react';

export default function AdminDashboard() {
  const [tab, setTab] = useState('analytics');
  const [analytics, setAnalytics] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [venues, setVenues] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [cities, setCities] = useState([]);
  const [planners, setPlanners] = useState([]);
  const [pricingConfig, setPricingConfig] = useState({});
  const [auditLogs, setAuditLogs] = useState([]);
  const [msg, setMsg] = useState('');

  // Forms
  const [newVenue, setNewVenue] = useState({
    name: '',
    propertyType: 'Heritage Hotels',
    cityId: '',
    address: '',
    description: '',
    guestCapacityMax: 300,
    roomsCount: 40,
    pricePerDay: '',
    luxuryLevel: 'Premium',
    verificationStatus: 'independently_listed',
  });
  const [geoJsonText, setGeoJsonText] = useState(
    '[{"stateName":"Madhya Pradesh","districtName":"Niwari","cityName":"Orchha","destinationType":"Royal Heritage","lat":25.3519,"lng":78.6419}]'
  );

  const loadAdminData = () => {
    Promise.all([
      api.get('/admin/analytics'),
      api.get('/admin/bookings'),
      api.get('/marketplace/venues'),
      api.get('/marketplace/vendors'),
      api.get('/geo/cities'),
      api.get('/admin/planners'),
      api.get('/marketplace/pricing-config'),
      api.get('/admin/audit-logs'),
    ])
      .then(([an, bk, vn, vd, ct, pl, pc, al]) => {
        setAnalytics(an.data.data);
        setBookings(bk.data.data || []);
        setVenues(vn.data.data || []);
        setVendors(vd.data.data || []);
        setCities(ct.data.data || []);
        setPlanners(pl.data.data || []);
        setPricingConfig(pc.data.data || {});
        setAuditLogs(al.data.data || []);
        if (!newVenue.cityId && ct.data.data?.[0]) {
          setNewVenue((p) => ({ ...p, cityId: ct.data.data[0]._id }));
        }
      })
      .catch(console.error);
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleUpdateBooking = async (bookingId, patch) => {
    await api.patch(`/admin/bookings/${bookingId}`, patch);
    setMsg('Booking updated successfully.');
    loadAdminData();
  };

  const handleAddVenue = async (e) => {
    e.preventDefault();
    await api.post('/admin/venues', newVenue);
    setMsg(`Venue "${newVenue.name}" added in selected Indian city!`);
    setNewVenue({ ...newVenue, name: '', address: '', description: '', pricePerDay: '' });
    loadAdminData();
  };

  const handleDeleteVenue = async (id) => {
    await api.delete(`/admin/venues/${id}`);
    setMsg('Venue deleted.');
    loadAdminData();
  };

  const handleImportGeo = async () => {
    try {
      const entries = JSON.parse(geoJsonText);
      const res = await api.post('/geo/import', { entries });
      setMsg(res.data.message);
      loadAdminData();
    } catch (err) {
      setMsg('Invalid JSON format or import error.');
    }
  };

  const handleVerifyVendor = async (id, verificationStatus) => {
    await api.patch(`/admin/vendors/${id}/verify`, { verificationStatus });
    setMsg(`Vendor status updated to ${verificationStatus}`);
    loadAdminData();
  };

  const handleSavePricing = async (e) => {
    e.preventDefault();
    await api.put('/admin/pricing-config', pricingConfig);
    setMsg('Global tax, commission & seasonal pricing updated.');
  };

  const kpis = analytics?.kpis || {};

  const tabs = [
    { id: 'analytics', label: 'Revenue & Analytics', icon: ShieldCheck },
    { id: 'bookings', label: `Bookings (${bookings.length})`, icon: CalendarCheck },
    { id: 'venues', label: `Venues (${venues.length})`, icon: Building2 },
    { id: 'geo', label: `Geography (${kpis.citiesCount || 0} Cities)`, icon: Globe2 },
    { id: 'vendors', label: `Vendors (${vendors.length})`, icon: Users },
    { id: 'pricing', label: 'Pricing & Taxes', icon: Sliders },
    { id: 'audit', label: 'Audit Logs', icon: FileText },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <span className="text-xs uppercase tracking-[0.22em] text-[#8A6D1B] font-semibold">
          VIVAAH VISTA Business Control Center
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#4A0E1C]">
          Admin Operations & Marketplace Governance
        </h1>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-950 font-semibold">
          {msg}
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-[#D4AF37]/30 pb-3">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                tab === t.id ? 'bg-[#4A0E1C] text-[#E7C96B]' : 'bg-white border border-stone-200 text-stone-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* ANALYTICS */}
      {tab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="luxury-card rounded-2xl p-4">
              <span className="text-xs text-stone-500">Verified Revenue</span>
              <div className="font-editorial text-2xl font-bold text-emerald-800">{formatINR(kpis.verifiedRevenue || 0)}</div>
            </div>
            <div className="luxury-card rounded-2xl p-4">
              <span className="text-xs text-stone-500">Total Bookings</span>
              <div className="font-editorial text-2xl font-bold text-[#4A0E1C]">{kpis.totalBookings || 0}</div>
            </div>
            <div className="luxury-card rounded-2xl p-4">
              <span className="text-xs text-stone-500">Pending Quotations</span>
              <div className="font-editorial text-2xl font-bold text-amber-700">{kpis.pendingQuotations || 0}</div>
            </div>
            <div className="luxury-card rounded-2xl p-4">
              <span className="text-xs text-stone-500">States & UTs</span>
              <div className="font-editorial text-2xl font-bold text-[#4A0E1C]">{kpis.statesCount || 36}</div>
            </div>
            <div className="luxury-card rounded-2xl p-4">
              <span className="text-xs text-stone-500">Cities / Venues / Vendors</span>
              <div className="font-editorial text-xl font-bold text-[#4A0E1C]">
                {kpis.citiesCount} / {kpis.venuesCount} / {kpis.vendorsCount}
              </div>
            </div>
          </div>

          <div className="luxury-card rounded-2xl p-6">
            <h3 className="font-editorial text-xl font-bold text-[#4A0E1C] mb-4">Bookings & Pipeline by City</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.popularCities || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="_id" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#5B0E2D" name="Bookings" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* BOOKINGS */}
      {tab === 'bookings' && (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="luxury-card rounded-2xl p-8 text-center text-sm text-stone-500">No booking requests yet.</div>
          ) : (
            bookings.map((b) => (
              <div key={b._id} className="luxury-card rounded-2xl p-5 space-y-3 text-xs">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <div>
                    <strong className="text-sm text-[#4A0E1C]">{b.bookingCode}</strong> — {b.customerInfo?.fullName} ({b.locationSnapshot?.cityName})
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#F3EBD8] text-[#5B0E2D] font-bold">{b.status}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center pt-2 border-t">
                  <select
                    value={b.status}
                    onChange={(e) => handleUpdateBooking(b._id, { status: e.target.value })}
                    className="px-2.5 py-1.5 rounded-lg border bg-white"
                  >
                    {['Draft', 'Pending', 'Under Review', 'Quotation Requested', 'Quotation Sent', 'Negotiation', 'Awaiting Advance', 'Confirmed', 'In Progress', 'Completed', 'Cancelled'].map((st) => (
                      <option key={st}>{st}</option>
                    ))}
                  </select>
                  <select
                    value={b.assignedPlanner?._id || ''}
                    onChange={(e) => handleUpdateBooking(b._id, { assignedPlanner: e.target.value })}
                    className="px-2.5 py-1.5 rounded-lg border bg-white"
                  >
                    <option value="">Assign Wedding Planner</option>
                    {planners.map((pl) => (
                      <option key={pl._id} value={pl._id}>{pl.fullName}</option>
                    ))}
                  </select>
                  <div className="flex items-center justify-between">
                    <strong>Est: {formatINR(b.pricingSummary?.totalEstimatedCost)}</strong>
                    <button
                      onClick={() => handleUpdateBooking(b._id, { availabilityVerified: true, quotationApproved: true, status: 'Quotation Sent' })}
                      className="px-3 py-1.5 rounded-lg bg-[#0D4F3C] text-white font-bold cursor-pointer"
                    >
                      Verify & Send Quote
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* VENUES */}
      {tab === 'venues' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleAddVenue} className="lg:col-span-5 luxury-card rounded-2xl p-6 space-y-3 text-xs">
            <h3 className="font-editorial text-xl font-bold text-[#4A0E1C] flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Venue in ANY Indian City
            </h3>
            <input required value={newVenue.name} onChange={(e) => setNewVenue({ ...newVenue, name: e.target.value })} placeholder="Venue Name" className="w-full px-3 py-2 rounded-lg border" />
            <select value={newVenue.cityId} onChange={(e) => setNewVenue({ ...newVenue, cityId: e.target.value })} className="w-full px-3 py-2 rounded-lg border bg-white">
              {cities.map((c) => (
                <option key={c._id} value={c._id}>{c.name}, {c.stateName}</option>
              ))}
            </select>
            <select value={newVenue.propertyType} onChange={(e) => setNewVenue({ ...newVenue, propertyType: e.target.value })} className="w-full px-3 py-2 rounded-lg border bg-white">
              {['Royal Palaces', 'Luxury Hotels', 'Heritage Hotels', 'Forts', 'Beach Resorts', 'Mountain Resorts', 'Private Villas', 'Farmhouses', 'Banquet Halls', 'Gardens', 'Luxury Lawns', 'Private Estates', 'Temples and Approved Ceremonial Venues', 'Destination Resorts', 'Lakeside Properties', 'Backwater Resorts'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <select value={newVenue.verificationStatus} onChange={(e) => setNewVenue({ ...newVenue, verificationStatus: e.target.value })} className="w-full px-3 py-2 rounded-lg border bg-white">
              <option value="verified_partner">Verified Partner</option>
              <option value="independently_listed">Independently Listed</option>
              <option value="sample_demo">Sample / Demo Listing</option>
            </select>
            <input type="number" value={newVenue.pricePerDay} onChange={(e) => setNewVenue({ ...newVenue, pricePerDay: e.target.value })} placeholder="Price per day (leave blank for Request Quote)" className="w-full px-3 py-2 rounded-lg border" />
            <textarea required value={newVenue.description} onChange={(e) => setNewVenue({ ...newVenue, description: e.target.value })} placeholder="Property overview..." className="w-full px-3 py-2 rounded-lg border" rows={3} />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#5B0E2D] text-white font-bold cursor-pointer">
              Publish Venue
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {venues.map((v) => (
              <div key={v._id} className="luxury-card rounded-xl p-4 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-sm text-[#4A0E1C]">{v.name}</div>
                  <div className="text-stone-500">{v.cityName}, {v.stateName} • {v.propertyType}</div>
                  <VerificationBadge status={v.verificationStatus} className="mt-1" />
                </div>
                <button onClick={() => handleDeleteVenue(v._id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GEOGRAPHY BULK IMPORT */}
      {tab === 'geo' && (
        <div className="luxury-card rounded-2xl p-6 space-y-4">
          <h3 className="font-editorial text-2xl font-bold text-[#4A0E1C]">
            Bulk City & District Dataset Importer (JSON)
          </h3>
          <p className="text-xs text-stone-600">
            Expand India’s geographical directory by pasting city/district JSON objects for any of the 28 States or 8 Union Territories.
          </p>
          <textarea
            rows={5}
            value={geoJsonText}
            onChange={(e) => setGeoJsonText(e.target.value)}
            className="w-full p-3 font-mono text-xs rounded-xl border bg-stone-50"
          />
          <button onClick={handleImportGeo} className="px-6 py-2.5 rounded-xl bg-[#5B0E2D] text-white text-xs font-bold cursor-pointer">
            Import Cities & Destinations
          </button>
        </div>
      )}

      {/* VENDORS */}
      {tab === 'vendors' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {vendors.map((vd) => (
            <div key={vd._id} className="luxury-card rounded-xl p-4 flex items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-bold text-sm">{vd.businessName}</div>
                <div className="text-stone-500">{vd.category} • {vd.cityName}</div>
                <VerificationBadge status={vd.verificationStatus} className="mt-1" />
              </div>
              <select
                value={vd.verificationStatus}
                onChange={(e) => handleVerifyVendor(vd._id, e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border bg-white"
              >
                <option value="verified_partner">Verified Partner</option>
                <option value="independently_listed">Independently Listed</option>
                <option value="sample_demo">Sample / Demo</option>
                <option value="pending_verification">Pending</option>
              </select>
            </div>
          ))}
        </div>
      )}

      {/* PRICING CONFIG */}
      {tab === 'pricing' && (
        <form onSubmit={handleSavePricing} className="luxury-card rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="font-semibold block mb-1">GST %</label>
            <input type="number" step="0.5" value={pricingConfig.gstPercentage || 18} onChange={(e) => setPricingConfig({ ...pricingConfig, gstPercentage: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg border" />
          </div>
          <div>
            <label className="font-semibold block mb-1">Service Charge %</label>
            <input type="number" step="0.5" value={pricingConfig.serviceChargePercentage || 5} onChange={(e) => setPricingConfig({ ...pricingConfig, serviceChargePercentage: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg border" />
          </div>
          <div>
            <label className="font-semibold block mb-1">Platform Commission %</label>
            <input type="number" step="0.5" value={pricingConfig.platformCommissionPercentage || 7} onChange={(e) => setPricingConfig({ ...pricingConfig, platformCommissionPercentage: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg border" />
          </div>
          <div>
            <label className="font-semibold block mb-1">Peak Season Multiplier</label>
            <input type="number" step="0.01" value={pricingConfig.peakSeasonMultiplier || 1.15} onChange={(e) => setPricingConfig({ ...pricingConfig, peakSeasonMultiplier: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg border" />
          </div>
          <div>
            <label className="font-semibold block mb-1">Weekend Multiplier</label>
            <input type="number" step="0.01" value={pricingConfig.weekendMultiplier || 1.08} onChange={(e) => setPricingConfig({ ...pricingConfig, weekendMultiplier: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg border" />
          </div>
          <div>
            <label className="font-semibold block mb-1">Advance Payment %</label>
            <input type="number" value={pricingConfig.advancePaymentPercentage || 25} onChange={(e) => setPricingConfig({ ...pricingConfig, advancePaymentPercentage: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg border" />
          </div>
          <div className="sm:col-span-3">
            <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#5B0E2D] text-white font-bold cursor-pointer">
              Save Global Pricing Rules
            </button>
          </div>
        </form>
      )}

      {/* AUDIT LOGS */}
      {tab === 'audit' && (
        <div className="luxury-card rounded-2xl p-6 space-y-2 text-xs">
          <h3 className="font-editorial text-xl font-bold text-[#4A0E1C] mb-3">Recent Security & Audit Trail</h3>
          {auditLogs.map((l) => (
            <div key={l._id} className="p-2.5 rounded-lg bg-[#FAF6EE] border flex justify-between">
              <span><strong>{l.action}</strong> ({l.resourceType}) — {l.actorEmail}</span>
              <span className="text-stone-500">{new Date(l.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
