'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AlertTriangle, CheckCircle, MapPin, ShieldAlert, ArrowLeft, Navigation } from 'lucide-react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';

interface Report {
    id: number;
    description: string;
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    authenticity_score: number;
    is_verified: boolean;
    created_at: string;
    report_type: string;
    latitude: number;
    longitude: number;
    image: string | null;
}

export default function ReportDetails() {
    const params = useParams();
    const router = useRouter();
    const [report, setReport] = useState<Report | null>(null);
    const [loading, setLoading] = useState(true);
    const [responding, setResponding] = useState(false);

    useEffect(() => {
        fetchReport();
    }, []);

    const fetchReport = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://127.0.0.1:8000/api/reports/${params.id}/`, {
                headers: {
                    'Authorization': `Token ${token}`
                }
            });
            if (res.ok) {
                setReport(await res.json());
            }
        } catch (error) {
            console.error('Failed to fetch report', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRespond = async () => {
        setResponding(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://127.0.0.1:8000/api/reports/${params.id}/respond/`, {
                method: 'POST',
                headers: {
                    'Authorization': `Token ${token}`
                }
            });
            if (res.ok) {
                alert('Response confirmed! Stay safe.');
            } else {
                alert('Failed to confirm response. Please try again.');
            }
        } catch (error) {
            console.error('Error responding', error);
        } finally {
            setResponding(false);
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'CRITICAL': return 'bg-red-100 text-red-700 border-red-200';
            case 'HIGH': return 'bg-orange-100 text-orange-700 border-orange-200';
            case 'MEDIUM': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    if (!report) return <div className="min-h-screen flex items-center justify-center">Report not found</div>;

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
            <Navbar />

            <main className="max-w-4xl mx-auto p-6">
                <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-6 transition-colors">
                    <ArrowLeft size={20} /> Back to Dashboard
                </button>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    {report.image && (
                        <div className="h-64 w-full bg-slate-100 relative">
                            <img src={report.image} alt="Report" className="w-full h-full object-cover" />
                        </div>
                    )}

                    <div className="p-8">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <div className="flex items-center gap-3 mb-3">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getPriorityColor(report.priority)}`}>
                                        {report.priority}
                                    </span>
                                    <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">
                                        {report.report_type}
                                    </span>
                                    {report.is_verified && (
                                        <span className="flex items-center gap-1 text-emerald-600 text-xs font-bold">
                                            <CheckCircle size={12} /> Verified
                                        </span>
                                    )}
                                </div>
                                <h1 className="text-2xl font-bold text-slate-900 mb-2">Emergency Report #{report.id}</h1>
                                <p className="text-slate-500 text-sm">Reported on {new Date(report.created_at).toLocaleString()}</p>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className="flex items-center gap-1 text-slate-500 text-sm font-medium bg-slate-100 px-3 py-1.5 rounded-lg">
                                    <ShieldAlert size={16} /> AI Confidence: {Math.round(report.authenticity_score || 0)}%
                                </span>
                            </div>
                        </div>

                        <div className="prose max-w-none text-slate-600 mb-8">
                            <p>{report.description}</p>
                        </div>

                        <div className="flex flex-col md:flex-row gap-4 border-t border-slate-100 pt-8">
                            <button
                                onClick={handleRespond}
                                disabled={responding}
                                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                {responding ? 'Confirming...' : 'I am Responding'}
                            </button>

                            <a
                                href={`https://www.google.com/maps/dir/?api=1&destination=${report.latitude},${report.longitude}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 px-6 rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
                            >
                                <Navigation size={20} /> Get Directions
                            </a>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
