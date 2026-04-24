'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, MapPin, Activity, CheckCircle, AlertTriangle, Clock, LogOut } from 'lucide-react';
import Link from 'next/link';

interface Report {
    id: number;
    latitude: number;
    longitude: number;
    description: string;
    report_type: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    verified: boolean;
    created_at: string;
    image?: string;
}

export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Number((R * c).toFixed(1));
}

interface Volunteer {
    id: number;
    status: 'AVAILABLE' | 'BUSY' | 'OFFLINE';
    skills: string;
    is_approved: boolean;
    latitude?: number;
    longitude?: number;
}

interface Notification {
    id: number;
    message: string;
    is_read: boolean;
    created_at: string;
}

export default function VolunteerDashboard() {
    const router = useRouter();
    const [volunteer, setVolunteer] = useState<Volunteer | null>(null);
    const [assignedReports, setAssignedReports] = useState<Report[]>([]);
    const [nearbyReports, setNearbyReports] = useState<Report[]>([]);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }

        const fetchData = async () => {
            try {
                // Fetch Volunteer Profile
                const profileRes = await fetch('http://127.0.0.1:8000/api/volunteers/me/', {
                    headers: { 'Authorization': `Token ${token}` }
                });
                if (profileRes.ok) {
                    setVolunteer(await profileRes.json());
                }

                // Fetch Notifications
                const notifRes = await fetch('http://127.0.0.1:8000/api/notifications/', {
                    headers: { 'Authorization': `Token ${token}` }
                });
                if (notifRes.ok) {
                    setNotifications(await notifRes.json());
                }

                // Fetch Assigned Reports
                const assignedRes = await fetch('http://127.0.0.1:8000/api/reports/assigned/', {
                    headers: { 'Authorization': `Token ${token}` }
                });
                if (assignedRes.ok) {
                    setAssignedReports(await assignedRes.json());
                }

                // Fetch Nearby Reports (Simulated by fetching all and filtering strictly for prototype)
                // In production, use a geospatial query
                const reportsRes = await fetch('http://127.0.0.1:8000/api/reports/', {
                    headers: { 'Authorization': `Token ${token}` }
                });
                if (reportsRes.ok) {
                    const allReports: Report[] = await reportsRes.json();
                    // Simple filter: High severity and not already assigned
                    // In a real app, we would calculate distance here
                    // Broadened filter for prototype: Include MEDIUM severity
                    const critical = allReports.filter(r =>
                        (r.severity === 'CRITICAL' || r.severity === 'HIGH' || r.severity === 'MEDIUM')
                    );
                    setNearbyReports(critical);
                }

            } catch (err) {
                console.error('Failed to load dashboard data', err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [router]);

    const [selectedReport, setSelectedReport] = useState<Report | null>(null);

    const updateStatus = async (newStatus: string) => {
        const token = localStorage.getItem('token');
        if (!volunteer || !token) return;

        try {
            const res = await fetch('http://127.0.0.1:8000/api/volunteers/me/', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Token ${token}`
                },
                body: JSON.stringify({ status: newStatus })
            });

            if (res.ok) {
                setVolunteer({ ...volunteer, status: newStatus as any });
            }
        } catch (err) {
            console.error('Failed to update status', err);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        localStorage.removeItem('username');
        router.push('/login');
    };

    const handleRespond = async (reportId: number) => {
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
            const res = await fetch(`http://127.0.0.1:8000/api/reports/${reportId}/respond/`, {
                method: 'POST',
                headers: {
                    'Authorization': `Token ${token}`
                }
            });

            if (res.ok) {
                // Refresh data
                // ideally just move from nearby to assigned locally to save specific call
                setNearbyReports(prev => prev.filter(r => r.id !== reportId));
                const report = nearbyReports.find(r => r.id === reportId);
                if (report) setAssignedReports(prev => [report, ...prev]);
                setSelectedReport(null);
            }
        } catch (err) {
            console.error('Failed to respond', err);
        }
    };

    const openDirections = (lat: number, lng: number) => {
        // Construct Google Maps URL
        // Assuming current location is unknown for now, we just open the destination
        // Or if we had volunteer location: `https://www.google.com/maps/dir/?api=1&origin=${volLat},${volLng}&destination=${lat},${lng}`
        const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
        window.open(url, '_blank');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">
                Loading dashboard...
            </div>
        );
    }

    if (!volunteer) return null;

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Header */}
            <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
                <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold text-xl text-slate-800">
                        <Shield className="text-emerald-600" />
                        <span>Volunteer Portal</span>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="text-sm font-medium text-slate-500 hover:text-red-500 flex items-center gap-1"
                    >
                        <LogOut size={16} /> Logout
                    </button>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">

                {/* Status Section */}
                <section className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Current Status</h2>
                            <p className="text-slate-500 text-sm">Update your availability for new missions</p>
                        </div>
                        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg">
                            {(['AVAILABLE', 'BUSY', 'OFFLINE'] as const).map(s => (
                                <button
                                    key={s}
                                    onClick={() => updateStatus(s)}
                                    className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${volunteer.status === s
                                        ? s === 'AVAILABLE' ? 'bg-emerald-500 text-white shadow-md'
                                            : s === 'BUSY' ? 'bg-amber-500 text-white shadow-md'
                                                : 'bg-slate-500 text-white shadow-md'
                                        : 'text-slate-500 hover:bg-white hover:shadow-sm'
                                        }`}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold ${volunteer.status === 'AVAILABLE' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        volunteer.status === 'BUSY' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                            'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}>
                        <div className={`w-2 h-2 rounded-full ${volunteer.status === 'AVAILABLE' ? 'bg-emerald-500 animate-pulse' :
                            volunteer.status === 'BUSY' ? 'bg-amber-500' :
                                'bg-slate-400'
                            }`} />
                        You are currently {volunteer.status.toLowerCase()}
                    </div>
                </section>

                <div className="grid md:grid-cols-2 gap-8">
                    {/* Active Missions */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <Activity className="text-blue-500" /> Active Missions
                        </h2>
                        <div className="space-y-4">
                            {assignedReports.length === 0 ? (
                                <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500">
                                    <CheckCircle className="mx-auto mb-2 opacity-20" size={48} />
                                    No active missions. You're all clear!
                                </div>
                            ) : (
                                assignedReports.map(report => (
                                    <div key={report.id} className="bg-white p-5 rounded-xl border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
                                        <div className="flex justify-between items-start mb-3">
                                            <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded-md uppercase">
                                                {report.report_type}
                                            </span>
                                            <span className={`text-xs font-bold px-2 py-1 rounded-full ${report.severity === 'CRITICAL' ? 'bg-red-100 text-red-600' :
                                                report.severity === 'HIGH' ? 'bg-orange-100 text-orange-600' :
                                                    'bg-yellow-100 text-yellow-700'
                                                }`}>
                                                {report.severity}
                                            </span>
                                        </div>
                                        <p className="text-slate-800 font-medium mb-3 line-clamp-2">{report.description}</p>
                                        <div className="flex items-center gap-4 text-xs text-slate-500">
                                            <span className="flex items-center gap-1">
                                                <MapPin size={14} /> Location Info
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Clock size={14} /> {new Date(report.created_at).toLocaleTimeString()}
                                            </span>
                                        </div>
                                        <div className="flex gap-2 mt-4">
                                            <button
                                                onClick={() => openDirections(report.latitude, report.longitude)}
                                                className="flex-1 bg-blue-50 text-blue-600 font-bold py-2 rounded-lg hover:bg-blue-100 transition-colors text-sm"
                                            >
                                                Get Directions
                                            </button>
                                            <Link
                                                href="/map"
                                                className="flex-1 text-center border border-slate-200 text-slate-600 font-bold py-2 rounded-lg hover:bg-slate-50 transition-colors text-sm"
                                            >
                                                View Map
                                            </Link>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>

                    {/* Nearby Alerts */}
                    <section>
                        <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <AlertTriangle className="text-amber-500" /> High Priority Nearby
                        </h2>
                        <div className="space-y-4">
                            {nearbyReports.length === 0 ? (
                                <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500">
                                    No critical alerts in your area.
                                </div>
                            ) : (
                                nearbyReports.map(report => (
                                    <div key={report.id} className="bg-white p-5 rounded-xl border border-slate-200 hover:border-amber-200 transition-all">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="font-bold text-slate-700">{report.report_type}</span>
                                            <div className="flex flex-col items-end gap-1">
                                                <span className="text-xs font-bold text-red-500">{report.severity}</span>
                                                {volunteer.latitude && volunteer.longitude && (
                                                    <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                                                        📍 {calculateDistance(volunteer.latitude, volunteer.longitude, report.latitude, report.longitude)} km away
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <p className="text-sm text-slate-600 mb-3 line-clamp-2">{report.description}</p>
                                        <div className="flex gap-3 mt-3">
                                            <button
                                                onClick={() => setSelectedReport(report)}
                                                className="flex-1 bg-slate-800 text-white text-sm font-bold py-2 rounded-lg hover:bg-slate-700 transition-colors"
                                            >
                                                View Details
                                            </button>
                                            <button
                                                onClick={() => handleRespond(report.id)}
                                                className="flex-1 bg-amber-100 text-amber-700 text-sm font-bold py-2 rounded-lg hover:bg-amber-200 transition-colors"
                                            >
                                                Respond
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>

                    {/* Notifications Section (Admin Alerts) */}
                    {notifications.length > 0 && (
                        <section className="md:col-span-2 mt-4">
                            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                                <Activity className="text-slate-600" /> Admin Alerts
                            </h2>
                            <div className="grid md:grid-cols-2 gap-4">
                                {notifications.map(notif => {
                                    const msgLower = notif.message.toLowerCase();
                                    const isCritical = msgLower.includes('severe') || msgLower.includes('critical');
                                    const isWarning = msgLower.includes('warning');

                                    let cardClasses = `p-4 rounded-xl border ${notif.is_read ? 'bg-slate-50 border-slate-100 text-slate-500' : 'bg-white border-blue-200 shadow-sm'}`;

                                    if (!notif.is_read) {
                                        if (isCritical) {
                                            cardClasses = 'p-4 rounded-xl border bg-red-50 border-red-200 text-red-900 shadow-sm';
                                        } else if (isWarning) {
                                            cardClasses = 'p-4 rounded-xl border bg-yellow-50 border-yellow-200 text-yellow-900 shadow-sm';
                                        }
                                    }

                                    return (
                                        <div key={notif.id} className={cardClasses}>
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="flex items-center gap-2">
                                                    {isCritical && !notif.is_read && <AlertTriangle size={16} className="text-red-600" />}
                                                    {isWarning && !notif.is_read && <AlertTriangle size={16} className="text-yellow-600" />}
                                                    <p className={`text-sm ${notif.is_read ? '' : 'font-medium'}`}>{notif.message}</p>
                                                </div>
                                                <span className="text-xs opacity-60 whitespace-nowrap ml-4">{new Date(notif.created_at).toLocaleTimeString()}</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    )}
                </div>
            </main>

            {/* Details Modal */}
            {selectedReport && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-2xl font-bold text-slate-900">{selectedReport.report_type}</h3>
                                    <span className={`inline-block mt-1 text-xs font-bold px-2 py-1 rounded-full ${selectedReport.severity === 'CRITICAL' ? 'bg-red-100 text-red-600' :
                                        selectedReport.severity === 'HIGH' ? 'bg-orange-100 text-orange-600' :
                                            'bg-yellow-100 text-yellow-700'
                                        }`}>
                                        {selectedReport.severity} Priority
                                    </span>
                                </div>
                                <button
                                    onClick={() => setSelectedReport(null)}
                                    className="p-2 hover:bg-slate-100 rounded-full text-slate-500"
                                >
                                    ✕
                                </button>
                            </div>

                            {/* Photo Section */}
                            {selectedReport.image ? (
                                <div className="mb-6 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={selectedReport.image}
                                        alt="Incident"
                                        className="w-full h-64 object-cover"
                                        onError={(e) => {
                                            const target = e.target as HTMLImageElement;
                                            target.style.display = 'none';
                                        }}
                                    />
                                    {/* <p className="text-xs text-red-500 p-2 font-mono break-all bg-slate-200">
                                        Debug Source: {selectedReport.image}
                                    </p> */}
                                </div>
                            ) : (
                                <div className="mb-6 p-6 bg-slate-50 text-slate-400 text-center rounded-xl border border-dashed border-slate-300">
                                    <p className="text-sm italic">No photo evidence provided for this report.</p>
                                </div>
                            )}

                            <div className="space-y-4 mb-8">
                                <div>
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Description</label>
                                    <p className="text-slate-700 mt-1">{selectedReport.description}</p>
                                </div>
                                <div className="flex gap-6">
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Time</label>
                                        <p className="text-slate-800 font-medium mt-1">
                                            {new Date(selectedReport.created_at).toLocaleString()}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Verification</label>
                                        <p className="flex items-center gap-1 mt-1 font-medium text-slate-800">
                                            {selectedReport.verified ? (
                                                <><CheckCircle size={16} className="text-emerald-500" /> Verified</>
                                            ) : (
                                                <><AlertTriangle size={16} className="text-amber-500" /> Unverified</>
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => {
                                        openDirections(selectedReport.latitude, selectedReport.longitude);
                                        setSelectedReport(null);
                                    }}
                                    className="flex-1 flex justify-center items-center gap-2 bg-white border-2 border-slate-200 text-slate-700 font-bold py-3 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-colors"
                                >
                                    <MapPin size={18} />
                                    Get Directions
                                </button>
                                <button
                                    onClick={() => handleRespond(selectedReport.id)}
                                    className="flex-1 flex justify-center items-center gap-2 bg-emerald-600 text-white font-bold py-3 rounded-xl hover:bg-emerald-700 shadow-lg shadow-emerald-200 transition-all"
                                >
                                    <Shield size={18} />
                                    Respond Now
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
