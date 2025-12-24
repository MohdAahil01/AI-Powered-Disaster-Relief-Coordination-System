'use client';

import { useState, useEffect } from 'react';
import { User, MapPin, Shield, Clock, CheckCircle } from 'lucide-react';
import Navbar from '@/components/Navbar';

export default function VolunteerProfile() {
    const [isEditing, setIsEditing] = useState(false);
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        skills: '',
        status: '',
        location: '', // Note: Location is lat/long in backend, this might need geocoding or just text if we change model. For now assuming text for simplicity or we need to handle lat/long. 
        // Wait, backend has lat/long. Let's stick to simple text fields for now as per user request "edit photo etc".
        // Actually, the user said "not the name, phone no. or emial etc".
        // Let's allow editing skills and status. Location is usually set by "Locate Me".
        // Let's add a photo upload.
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            // In a real app, we'd get the ID from context or token. 
            // For this demo, we might need a way to identify the current volunteer.
            // Assuming we can get "my profile" or similar. 
            // Since we don't have a "me" endpoint, we'll fetch all and filter by username stored in localstorage, or just pick the first one for demo.
            // BETTER: Use the stored username/id from login.
            const username = localStorage.getItem('username');
            const token = localStorage.getItem('token');

            if (username && token) {
                const res = await fetch('http://127.0.0.1:8000/api/volunteers/', {
                    headers: {
                        'Authorization': `Token ${token}`
                    }
                });
                if (res.ok) {
                    const vols = await res.json();
                    const myProfile = vols.find((v: any) => v.username === username);
                    if (myProfile) {
                        setProfile(myProfile);
                        setFormData({
                            skills: myProfile.skills,
                            status: myProfile.status,
                            location: `${myProfile.latitude}, ${myProfile.longitude}` // Display only
                        });
                    }
                }
            }
        } catch (error) {
            console.error('Failed to fetch profile', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!profile) return;
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://127.0.0.1:8000/api/volunteers/${profile.id}/`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Token ${token}`
                },
                body: JSON.stringify({
                    skills: formData.skills,
                    status: formData.status
                })
            });
            if (res.ok) {
                setProfile({ ...profile, ...formData });
                setIsEditing(false);
                alert('Profile updated!');
            }
        } catch (error) {
            console.error('Failed to update profile', error);
        }
    };

    const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!profile || !e.target.files?.[0]) return;

        const formData = new FormData();
        formData.append('photo', e.target.files[0]);

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://127.0.0.1:8000/api/volunteers/${profile.id}/`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Token ${token}`
                },
                body: formData
            });
            if (res.ok) {
                const updated = await res.json();
                setProfile(updated);
                alert('Photo updated!');
            }
        } catch (error) {
            console.error('Failed to upload photo', error);
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    if (!profile) return <div className="min-h-screen flex items-center justify-center">Profile not found. Please log in.</div>;

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
            <Navbar />

            <main className="max-w-4xl mx-auto p-6">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="bg-blue-600 h-32"></div>
                    <div className="px-8 pb-8">
                        <div className="relative -top-12 flex justify-between items-end mb-6">
                            <div className="bg-white p-2 rounded-full relative group">
                                <div className="bg-slate-100 w-24 h-24 rounded-full flex items-center justify-center border-4 border-white shadow-sm overflow-hidden">
                                    {profile.photo ? (
                                        <img src={profile.photo} alt="Profile" className="w-full h-full object-cover" />
                                    ) : (
                                        <User size={40} className="text-slate-400" />
                                    )}
                                </div>
                                <label className="absolute bottom-0 right-0 bg-blue-600 text-white p-1.5 rounded-full cursor-pointer hover:bg-blue-700 transition-colors shadow-sm">
                                    <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                                    <User size={14} />
                                </label>
                            </div>
                            <button
                                onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                                className={`mb-4 px-4 py-2 rounded-lg font-bold text-sm transition-colors ${isEditing ? 'bg-emerald-500 hover:bg-emerald-600 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}
                            >
                                {isEditing ? 'Save Changes' : 'Edit Profile'}
                            </button>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <h1 className="text-2xl font-bold text-slate-900">{profile.username}</h1>
                                <p className="text-slate-500 flex items-center gap-2 mt-1">
                                    <Shield size={16} className="text-emerald-500" />
                                    {profile.is_approved ? 'Verified Volunteer' : 'Pending Approval'}
                                </p>
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Current Status</label>
                                        {isEditing ? (
                                            <select
                                                value={formData.status}
                                                onChange={e => setFormData({ ...formData, status: e.target.value })}
                                                className="w-full p-2 border rounded bg-white"
                                            >
                                                <option value="AVAILABLE">Available</option>
                                                <option value="BUSY">Busy</option>
                                                <option value="OFFLINE">Offline</option>
                                            </select>
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <span className={`w-3 h-3 rounded-full ${profile.status === 'AVAILABLE' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
                                                <span className="font-bold text-slate-700">{profile.status}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Skills & Certifications</label>
                                        {isEditing ? (
                                            <input
                                                value={formData.skills}
                                                onChange={e => setFormData({ ...formData, skills: e.target.value })}
                                                className="w-full p-2 border rounded"
                                                placeholder="e.g. Medical, First Aid"
                                            />
                                        ) : (
                                            <p className="font-medium text-slate-700">{profile.skills || 'No skills listed'}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Last Known Location</label>
                                        <div className="flex items-center gap-2 text-slate-700">
                                            <MapPin size={18} className="text-blue-500" />
                                            {profile.latitude ? `${profile.latitude}, ${profile.longitude}` : 'Unknown'}
                                        </div>
                                    </div>

                                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Total Service Hours</label>
                                        <div className="flex items-center gap-2 text-slate-700">
                                            <Clock size={18} className="text-orange-500" />
                                            48 Hours
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
