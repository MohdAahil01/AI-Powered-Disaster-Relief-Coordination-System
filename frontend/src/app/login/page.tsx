'use client';

import { useState } from 'react';
import { HeartHandshake, ArrowRight, Lock, Mail, Eye, EyeOff, User, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        role: 'VOLUNTEER' // Default role
    });
    const [showPassword, setShowPassword] = useState(false);

    const router = useRouter();
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            const res = await fetch('http://127.0.0.1:8000/api/login/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: formData.username,
                    password: formData.password,
                    role: formData.role // Pass selected role
                }),
            });

            const data = await res.json();

            if (res.ok) {
                // Check if selected role matches returned role (optional strictness)
                // For now, redirect based on returned role
                // Store user session
                localStorage.setItem('username', data.username);
                localStorage.setItem('role', data.role);
                localStorage.setItem('token', data.token);

                if (data.role === 'ADMIN') {
                    router.push('/admin');
                } else {
                    router.push('/volunteer/dashboard');
                }
            } else {
                setError(data.error || 'Login failed');
            }
        } catch (err) {
            setError('Connection failed');
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-6">
            <div className="max-w-md w-full bg-white rounded-2xl p-8 border border-slate-200 shadow-xl">
                <Link href="/" className="flex items-center gap-2 text-slate-500 hover:text-blue-600 mb-6 text-sm font-medium transition-colors">
                    <ArrowLeft size={16} /> Back to Home
                </Link>

                <div className="mb-8 text-center">
                    <Link href="/" className="inline-flex items-center gap-2 text-3xl font-bold text-blue-900 mb-2">
                        <HeartHandshake className="text-blue-600" size={32} />
                        <span>Disaster Relief</span>
                    </Link>
                    <p className="text-slate-600">Welcome back, responder.</p>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Sign In</h2>

                {
                    error && (
                        <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">
                            {error}
                        </div>
                    )
                }

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-2">I am a...</label>
                        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, role: 'VOLUNTEER' })}
                                className={`py-2 text-sm font-bold rounded-md transition-all ${formData.role === 'VOLUNTEER' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                Volunteer
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, role: 'ADMIN' })}
                                className={`py-2 text-sm font-bold rounded-md transition-all ${formData.role === 'ADMIN' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                Admin
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-2">Username</label>
                        <div className="relative">
                            <User className="absolute left-3 top-3 text-slate-400" size={20} />
                            <input
                                type="text"
                                value={formData.username}
                                onChange={e => setFormData({ ...formData, username: e.target.value })}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-3 pl-10 pr-4 focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 transition-all"
                                placeholder="username"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-2">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-3 text-slate-400" size={20} />
                            <input
                                type={showPassword ? "text" : "password"}
                                value={formData.password}
                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-3 pl-10 pr-12 focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 transition-all"
                                placeholder="••••••••"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                            <span className="text-slate-600">Remember me</span>
                        </label>
                        <a href="#" className="text-blue-600 hover:underline font-medium">Forgot password?</a>
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-600/20 hover:scale-[1.02]"
                    >
                        Sign In <ArrowRight size={20} />
                    </button>
                </form>

                <div className="mt-8 text-center text-sm text-slate-600">
                    Don't have an account?{' '}
                    <Link href="/signup" className="text-blue-600 font-bold hover:underline">
                        Join the network
                    </Link>
                </div>
            </div>
        </div>
    );
}
