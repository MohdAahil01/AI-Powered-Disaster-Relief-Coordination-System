'use client';

import { useState, useEffect } from 'react';
import {
    Package, Plus, Trash2, RefreshCw, Truck, Users,
    Droplets, Home, Stethoscope, Utensils, Activity,
    ChevronRight, Settings, LogOut, CheckCircle, XCircle
} from 'lucide-react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';

interface Resource {
    id: number;
    name: string;
    resource_type: string;
    quantity: number;
}

interface Volunteer {
    id: number;
    username: string; // Mapped from user.username
    status: string;
    is_approved: boolean;
    skills: string;
}

interface TransportRequest {
    id: number;
    title: string;
    origin: string;
    destination: string;
    status: string;
}

export default function AdminDashboard() {
    const [resources, setResources] = useState<Resource[]>([]);
    const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
    const [transportRequests, setTransportRequests] = useState<TransportRequest[]>([]);
    const [loading, setLoading] = useState(true);

    const [reports, setReports] = useState<any[]>([]);
    const [donations, setDonations] = useState<any[]>([]);
    const [showAddVolunteer, setShowAddVolunteer] = useState(false);

    useEffect(() => {
        fetchDashboardData();
        // Poll for updates every 10 seconds
        const interval = setInterval(fetchDashboardData, 10000);
        return () => clearInterval(interval); 
    }, []);

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { 'Authorization': `Token ${token}` };
            // console.log('Fetching dashboard data...');

            const [invRes, volRes, transRes, repRes, donRes] = await Promise.all([
                fetch('http://127.0.0.1:8000/api/inventory/', { headers }),
                fetch('http://127.0.0.1:8000/api/volunteers/', { headers }),
                fetch('http://127.0.0.1:8000/api/transport/', { headers }),
                fetch('http://127.0.0.1:8000/api/reports/', { headers }),
                fetch('http://127.0.0.1:8000/api/donations/', { headers })
            ]);

            if (invRes.ok) setResources(await invRes.json());
            if (volRes.ok) {
                const vols = await volRes.json();
                // console.log('Volunteers fetched:', vols.length);
                setVolunteers(vols);
            } else {
                console.error('Failed to fetch volunteers', volRes.status);
            }
            if (transRes.ok) setTransportRequests(await transRes.json());
            if (repRes.ok) setReports(await repRes.json());
            if (donRes.ok) setDonations(await donRes.json());
            if (transRes.ok) setTransportRequests(await transRes.json());
            if (repRes.ok) setReports(await repRes.json());
        } catch (error) {
            console.error('Failed to fetch dashboard data', error);
        } finally {
            setLoading(false);
        }
    };

    const addVolunteer = async (e: React.FormEvent) => {
        e.preventDefault();
        const form = e.target as any;
        const username = form.username.value;
        const email = form.email.value;
        const password = form.password.value;

        try {
            const res = await fetch('http://127.0.0.1:8000/api/register/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password, role: 'VOLUNTEER' })
            });
            if (res.ok) {
                setShowAddVolunteer(false);
                fetchDashboardData(); // Refresh list (new volunteer will be pending)
                alert('Volunteer added! They need to be approved.');
            } else {
                alert('Failed to add volunteer');
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleApproveVolunteer = async (id: number) => {
        try {
            const token = localStorage.getItem('token');
            console.log(`Approving volunteer ${id} with token: ${token}`); // Debug log

            const res = await fetch(`http://127.0.0.1:8000/api/volunteers/${id}/approve/`, {
                method: 'POST',
                headers: {
                    'Authorization': `Token ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (res.ok) {
                console.log('Approval successful');
                fetchDashboardData(); // Refresh
            } else {
                const errData = await res.json();
                console.error('Approval failed', errData);
                alert(`Failed to approve: ${errData.detail || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Failed to approve volunteer', error);
            alert('Network error while approving volunteer');
        }
    };

    const handleRejectVolunteer = async (id: number) => {
        if (!confirm('Are you sure you want to reject and remove this volunteer request?')) return;
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://127.0.0.1:8000/api/volunteers/${id}/reject/`, {
                method: 'POST',
                headers: {
                    'Authorization': `Token ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (res.ok) {
                fetchDashboardData(); // Refresh
            } else {
                alert('Failed to reject volunteer');
            }
        } catch (error) {
            console.error('Failed to reject volunteer', error);
        }
    };

    const handleVerifyReport = async (id: number) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://127.0.0.1:8000/api/reports/${id}/verify_manual/`, {
                method: 'POST',
                headers: {
                    'Authorization': `Token ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (res.ok) {
                setReports(prev => prev.map(r => r.id === id ? { ...r, verified: true } : r));
            } else {
                alert('Failed to verify report manually.');
            }
        } catch (error) {
            console.error('Manual verification failed:', error);
            alert('Network error while verifying report.');
        }
    };

    const [showBroadcast, setShowBroadcast] = useState(false);

    const sendBroadcast = async (e: React.FormEvent) => {
        e.preventDefault();
        const form = e.target as any;
        const message = form.message.value;

        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://127.0.0.1:8000/api/broadcast/', {
                method: 'POST',
                headers: {
                    'Authorization': `Token ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ message })
            });

            if (res.ok) {
                const data = await res.json();
                setShowBroadcast(false);
                alert('Broadcast Sent Successfully!');
            } else {
                const text = await res.text();
                console.error('Broadcast Response:', text);
                try {
                    const err = JSON.parse(text);
                    alert(`Failed (Status: ${res.status}): ${err.error || err.detail || 'Unknown error'}`);
                } catch (e) {
                    alert(`Failed (Status: ${res.status}): Server returned HTML (check console).`);
                }
            }
        } catch (error) {
            console.error(error);
            alert('Network Error');
        }
    };

    // Helper to map resource type to icon and color
    const getResourceMeta = (type: string) => {
        switch (type) {
            case 'WATER': return { icon: Droplets, color: 'text-blue-500', bg: 'bg-blue-100', max: 5000, unit: 'liters' };
            case 'FOOD': return { icon: Utensils, color: 'text-orange-500', bg: 'bg-orange-100', max: 1000, unit: 'kg' };
            case 'MEDICAL_KITS': return { icon: Stethoscope, color: 'text-red-500', bg: 'bg-red-100', max: 150, unit: 'kits' };
            case 'SHELTER': return { icon: Home, color: 'text-emerald-500', bg: 'bg-emerald-100', max: 600, unit: 'beds' };
            default: return { icon: Package, color: 'text-slate-500', bg: 'bg-slate-100', max: 100, unit: 'units' };
        }
    };

    const pendingVolunteers = volunteers.filter(v => !v.is_approved);
    const activeVolunteers = volunteers.filter(v => v.is_approved);

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
            <Navbar />

            {/* Broadcast Modal */}
            {showBroadcast && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-xl w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4">Broadcast Alert</h2>
                        <p className="text-sm text-slate-500 mb-4">Send a notification to all {activeVolunteers.length} active volunteers.</p>
                        <form onSubmit={sendBroadcast} className="space-y-4">
                            <textarea name="message" placeholder="Message content..." className="w-full p-2 border rounded h-32" required />
                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setShowBroadcast(false)} className="px-4 py-2 text-slate-600">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-red-600 text-white rounded">Send Broadcast</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Add Volunteer Modal */}
            {showAddVolunteer && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-xl w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4">Add New Volunteer</h2>
                        <form onSubmit={addVolunteer} className="space-y-4">
                            <input name="username" placeholder="Username" className="w-full p-2 border rounded" required />
                            <input name="email" type="email" placeholder="Email Address" className="w-full p-2 border rounded" required />
                            <input name="password" type="password" placeholder="Password" className="w-full p-2 border rounded" required />
                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setShowAddVolunteer(false)} className="px-4 py-2 text-slate-600">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Add Volunteer</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <main className="max-w-7xl mx-auto p-6 space-y-8">

                {/* Resource Management Section (New) */}
                <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Inventory Stats */}
                    <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                <Package size={20} className="text-blue-600" /> Resource Management
                            </h2>
                            <button onClick={fetchDashboardData} className="text-slate-400 hover:text-blue-600 transition-colors">
                                <RefreshCw size={18} />
                            </button>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {resources.map((resource) => {
                                const meta = getResourceMeta(resource.resource_type);
                                const percent = Math.min((resource.quantity / meta.max) * 100, 100);

                                return (
                                    <div key={resource.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50">
                                        <div className={`w-10 h-10 ${meta.bg} ${meta.color} rounded-lg flex items-center justify-center mb-3`}>
                                            <meta.icon size={20} />
                                        </div>
                                        <p className="text-xs text-slate-500 font-medium">{resource.name}</p>
                                        <p className="text-xl font-bold text-slate-900 my-1">{resource.quantity}</p>
                                        <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                                            <div className={`h-1.5 rounded-full ${meta.color.replace('text-', 'bg-')}`} style={{ width: `${percent}%` }} />
                                        </div>
                                    </div>
                                );
                            })}
                            {resources.length === 0 && (
                                <div className="col-span-full text-center py-8 text-slate-400 text-sm">
                                    No resources in inventory.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Recent Donations */}
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                            <Truck size={20} className="text-emerald-600" /> Recent Donations
                        </h2>
                        <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                            {donations.length === 0 ? (
                                <p className="text-slate-500 text-center py-4 text-sm">No recent donations.</p>
                            ) : donations.slice(0, 10).map((donation: any) => (
                                <div key={donation.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                                    <div className="bg-emerald-100 text-emerald-600 p-2 rounded-full shrink-0">
                                        <Package size={16} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-900">{donation.target_resource || donation.item_name}</p>
                                        <p className="text-xs text-slate-600">
                                            <span className="font-semibold">{donation.quantity} units</span> by {donation.donor_name}
                                        </p>
                                        <p className="text-[10px] text-slate-400 mt-1">{new Date(donation.timestamp).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Reports Feed */}
                <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                        <Activity size={20} className="text-red-600" /> Recent Emergency Reports
                    </h2>
                    <div className="space-y-4">
                        {reports.length === 0 ? (
                            <p className="text-slate-500 text-center py-4">No active reports.</p>
                        ) : reports.slice(0, 5).map((report: any) => (
                            <div key={report.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                                <div>
                                    <h3 className="font-bold text-slate-900">{report.report_type || 'Emergency'}</h3>
                                    <p className="text-sm text-slate-600">{report.description}</p>
                                    <p className="text-xs text-slate-400 mt-1">{new Date(report.created_at).toLocaleString()}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${report.verified ? 'bg-emerald-100 text-emerald-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                        {report.verified ? 'Verified' : 'Pending'}
                                    </span>
                                    {!report.verified && (
                                        <button 
                                            onClick={() => handleVerifyReport(report.id)}
                                            className="flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-bold hover:bg-blue-200 transition-colors"
                                        >
                                            <CheckCircle size={14} /> Verify
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <div className="grid md:grid-cols-2 gap-6">
                    {/* Volunteer Coordination */}
                    <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                            <Users size={20} className="text-blue-600" /> Volunteer Management
                        </h2>

                        {/* Pending Approvals */}
                        {pendingVolunteers.length > 0 && (
                            <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                <h3 className="text-sm font-bold text-yellow-800 mb-3">Pending Approvals ({pendingVolunteers.length})</h3>
                                <div className="space-y-2">
                                    {pendingVolunteers.map(vol => (
                                        <div key={vol.id} className="flex justify-between items-center bg-white p-2 rounded border border-yellow-100">
                                            <span className="text-sm font-medium text-slate-700">{vol.username || `Volunteer #${vol.id}`}</span>
                                            <div className="flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        handleRejectVolunteer(vol.id);
                                                    }}
                                                    className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded font-bold hover:bg-red-200"
                                                >
                                                    Reject
                                                </button>
                                                <button
                                                    onClick={() => handleApproveVolunteer(vol.id)}
                                                    className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded font-bold hover:bg-emerald-200"
                                                >
                                                    Approve
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="mb-6">
                            <div className="flex justify-between items-end mb-2">
                                <div>
                                    <span className="text-3xl font-bold text-slate-900">{activeVolunteers.length}</span>
                                    <span className="text-slate-500 text-sm ml-2">Active Volunteers</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            {activeVolunteers.slice(0, 5).map((vol, i) => (
                                <div key={i} className="flex justify-between items-center text-sm border-b border-slate-50 last:border-0 pb-2 last:pb-0">
                                    <div className="flex items-center gap-2 text-slate-600">
                                        <div className={`w-2 h-2 rounded-full ${vol.status === 'AVAILABLE' ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                                        {vol.username || `Volunteer #${vol.id}`}
                                    </div>
                                    <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-500">{vol.skills || 'General'}</span>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Quick Actions */}
                    <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <h2 className="text-lg font-bold text-slate-900 mb-6">Quick Actions</h2>
                        <div className="space-y-3">
                            <button onClick={() => setShowAddVolunteer(true)} className="w-full flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 hover:border-blue-200 transition-all group text-left">
                                <div className="bg-slate-100 p-2 rounded-lg group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                                    <Plus size={18} />
                                </div>
                                <span className="font-medium text-slate-700 group-hover:text-blue-700">Add Volunteer Manually</span>
                                <ChevronRight className="ml-auto text-slate-300 group-hover:text-blue-400" size={16} />
                            </button>

                            <button onClick={() => setShowBroadcast(true)} className="w-full flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 hover:border-blue-200 transition-all group text-left">
                                <div className="bg-slate-100 p-2 rounded-lg group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                                    <Users size={18} />
                                </div>
                                <span className="font-medium text-slate-700 group-hover:text-blue-700">Broadcast Alert</span>
                                <ChevronRight className="ml-auto text-slate-300 group-hover:text-blue-400" size={16} />
                            </button>

                            {[
                                { icon: Truck, label: 'Schedule Transport' },
                                { icon: RefreshCw, label: 'Sync Inventory' },
                            ].map((action, i) => (
                                <button key={i} className="w-full flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 hover:border-blue-200 transition-all group text-left">
                                    <div className="bg-slate-100 p-2 rounded-lg group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                                        <action.icon size={18} />
                                    </div>
                                    <span className="font-medium text-slate-700 group-hover:text-blue-700">{action.label}</span>
                                    <ChevronRight className="ml-auto text-slate-300 group-hover:text-blue-400" size={16} />
                                </button>
                            ))}
                        </div>
                    </section>
                </div>

                {/* Transport Logistics */}
                <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                        <Truck size={20} className="text-slate-700" /> Active Transport Requests
                    </h2>

                    <div className="space-y-4">
                        {transportRequests.length === 0 ? (
                            <p className="text-slate-500 text-sm text-center py-4">No active transport requests.</p>
                        ) : transportRequests.map((item, i) => (
                            <div key={i} className="flex flex-col md:flex-row md:items-center justify-between p-4 border border-slate-100 rounded-xl hover:border-slate-200 transition-colors">
                                <div className="mb-3 md:mb-0">
                                    <h3 className="font-bold text-slate-900">{item.title}</h3>
                                    <p className="text-sm text-slate-500 flex items-center gap-1">
                                        {item.origin} → {item.destination}
                                    </p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-100 text-blue-700">
                                        {item.status}
                                    </span>
                                    <button className="text-sm font-medium text-slate-600 border border-slate-200 px-4 py-2 rounded-lg hover:bg-slate-50">
                                        Track
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </main>
        </div>
    );
}
