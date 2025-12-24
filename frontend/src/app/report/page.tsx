'use client';

import { useState } from 'react';
import { AlertTriangle, Camera, MapPin, Send, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function ReportPage() {
    const [formData, setFormData] = useState({
        description: '',
        report_type: 'OTHER',
        severity: 'MEDIUM',
        latitude: '',
        longitude: '',
    });
    const [image, setImage] = useState<File | null>(null);
    const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus('submitting');

        const data = new FormData();
        data.append('description', formData.description);
        data.append('report_type', formData.report_type);
        data.append('severity', formData.severity);
        data.append('latitude', formData.latitude || '0');
        data.append('longitude', formData.longitude || '0');
        if (image) {
            data.append('image', image);
        }

        try {
            const res = await fetch('http://127.0.0.1:8000/api/reports/', {
                method: 'POST',
                body: data,
            });

            if (res.ok) {
                setStatus('success');
                setFormData({ description: '', report_type: 'OTHER', severity: 'MEDIUM', latitude: '', longitude: '' });
                setImage(null);
            } else {
                setStatus('error');
            }
        } catch (err) {
            setStatus('error');
        }
    };

    const getLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition((position) => {
                setFormData(prev => ({
                    ...prev,
                    latitude: position.coords.latitude.toString(),
                    longitude: position.coords.longitude.toString()
                }));
            });
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 p-6 flex justify-center items-center">
            <div className="max-w-md w-full bg-white rounded-2xl p-8 border border-slate-200 shadow-xl">
                <Link href="/" className="flex items-center gap-2 text-slate-500 hover:text-blue-600 mb-6 text-sm font-medium transition-colors">
                    <ArrowLeft size={16} /> Back to Home
                </Link>

                <div className="flex items-center gap-3 mb-8">
                    <div className="bg-red-50 p-3 rounded-full">
                        <AlertTriangle className="text-red-600" size={24} />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">Report Emergency</h1>
                </div>

                {status === 'success' ? (
                    <div className="text-center py-12">
                        <div className="text-emerald-500 text-5xl mb-4">✓</div>
                        <h3 className="text-xl font-bold mb-2 text-slate-900">Report Submitted</h3>
                        <p className="text-slate-600 mb-6">Help is on the way. Thank you for your contribution.</p>
                        <button onClick={() => setStatus('idle')} className="text-blue-600 font-bold hover:underline">Submit Another</button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-2">Incident Type</label>
                            <select
                                value={formData.report_type}
                                onChange={e => setFormData({ ...formData, report_type: e.target.value })}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 outline-none text-slate-900"
                            >
                                <option value="FIRE">Fire</option>
                                <option value="FLOOD">Flood</option>
                                <option value="MEDICAL">Medical Emergency</option>
                                <option value="INFRASTRUCTURE">Infrastructure Damage</option>
                                <option value="OTHER">Other</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-2">Severity</label>
                            <div className="flex gap-2">
                                {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((sev) => (
                                    <button
                                        key={sev}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, severity: sev })}
                                        className={`flex-1 py-2 rounded-lg text-xs font-bold transition-colors ${formData.severity === sev
                                                ? 'bg-red-600 text-white shadow-md'
                                                : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                            }`}
                                    >
                                        {sev}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-2">Description</label>
                            <textarea
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 h-32 focus:ring-2 focus:ring-blue-500 outline-none resize-none text-slate-900"
                                placeholder="Describe the situation..."
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <button
                                type="button"
                                onClick={getLocation}
                                className="flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 py-3 rounded-lg text-sm font-medium text-slate-700 transition-colors"
                            >
                                <MapPin size={18} className="text-blue-500" />
                                {formData.latitude ? 'Location Set' : 'Get Location'}
                            </button>
                            <label className="flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 py-3 rounded-lg text-sm font-medium text-slate-700 transition-colors cursor-pointer">
                                <Camera size={18} className="text-emerald-500" />
                                {image ? 'Photo Added' : 'Add Photo'}
                                <input type="file" className="hidden" onChange={e => setImage(e.target.files?.[0] || null)} accept="image/*" />
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={status === 'submitting'}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-600/20"
                        >
                            {status === 'submitting' ? 'Submitting...' : (
                                <>
                                    <Send size={20} /> Submit Report
                                </>
                            )}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
