
'use client';

import { useState } from 'react';
import { Users, MapPin, CheckCircle, ArrowLeft, Mail, X } from 'lucide-react';
import Link from 'next/link';

const SKILLS_LIST = ['Medical', 'Rescue', 'Logistics', 'Driver', 'Construction', 'Psych Support', 'Translation', 'Firefighting'];

export default function VolunteerPage() {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        skills: '',
        latitude: '',
        longitude: '',
    });
    const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus('submitting');

        try {
            const res = await fetch('http://127.0.0.1:8000/api/register/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...formData,
                    latitude: formData.latitude || null,
                    longitude: formData.longitude || null,
                }),
            });

            if (res.ok) {
                setStatus('success');
                setFormData({ username: '', email: '', password: '', skills: '', latitude: '', longitude: '' });
            } else {
                setStatus('error');
            }
        } catch (err) {
            setStatus('error');
        }
    };

    const toggleSkill = (skill: string) => {
        const currentSkills = formData.skills ? formData.skills.split(', ').filter(s => s) : [];
        let newSkills;
        if (currentSkills.includes(skill)) {
            newSkills = currentSkills.filter(s => s !== skill);
        } else {
            newSkills = [...currentSkills, skill];
        }
        setFormData({ ...formData, skills: newSkills.join(', ') });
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
                    <div className="bg-emerald-50 p-3 rounded-full">
                        <Users className="text-emerald-600" size={24} />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">Join as Volunteer</h1>
                </div>

                {status === 'success' ? (
                    <div className="text-center py-12">
                        <div className="text-emerald-500 text-5xl mb-4">✓</div>
                        <h3 className="text-xl font-bold mb-2 text-slate-900">Registered Successfully</h3>
                        <p className="text-slate-600 mb-6">Thank you for joining our relief network.</p>
                        <button onClick={() => setStatus('idle')} className="text-emerald-600 font-bold hover:underline">Register Another</button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-2">Username</label>
                            <input
                                type="text"
                                value={formData.username}
                                onChange={e => setFormData({ ...formData, username: e.target.value })}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 focus:ring-2 focus:ring-emerald-500 outline-none text-slate-900"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-2">Email</label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 focus:ring-2 focus:ring-emerald-500 outline-none text-slate-900"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-2">Password</label>
                            <input
                                type="password"
                                value={formData.password}
                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 focus:ring-2 focus:ring-emerald-500 outline-none text-slate-900"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-2">Skills</label>
                            <div className="flex flex-wrap gap-2 mb-2">
                                {SKILLS_LIST.map(skill => (
                                    <button
                                        key={skill}
                                        type="button"
                                        onClick={() => toggleSkill(skill)}
                                        className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${formData.skills.includes(skill)
                                                ? 'bg-emerald-100 text-emerald-700 border-emerald-300 shadow-sm'
                                                : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                                            }`}
                                    >
                                        {skill}
                                    </button>
                                ))}
                            </div>
                            <input
                                type="text"
                                value={formData.skills}
                                readOnly
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-500 text-sm italic cursor-not-allowed outline-none"
                                placeholder="Selected skills will appear here..."
                            />
                        </div>

                        <button
                            type="button"
                            onClick={getLocation}
                            className="w-full flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 py-3 rounded-lg text-sm font-medium text-slate-700 transition-colors"
                        >
                            <MapPin size={18} className="text-blue-500" />
                            {formData.latitude ? 'Location Set' : 'Set Current Location'}
                        </button>

                        <button
                            type="submit"
                            disabled={status === 'submitting'}
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-600/20"
                        >
                            {status === 'submitting' ? 'Registering...' : (
                                <>
                                    <CheckCircle size={20} /> Register
                                </>
                            )}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}

