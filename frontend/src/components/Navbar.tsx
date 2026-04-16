'use client';

import { HeartHandshake, LogOut } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
    const pathname = usePathname();
    const isAdmin = pathname.startsWith('/admin');

    return (
        <nav className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-10">
            <div className="flex items-center gap-8">
                <Link href="/" className="flex items-center gap-2 text-xl font-bold text-blue-900">
                    <HeartHandshake className="text-blue-600" size={28} />
                    <span>Disaster Relief</span>
                </Link>
                <div className="hidden md:flex gap-6 text-sm font-medium text-slate-500">
                    {isAdmin ? (
                        <>
                            <Link href="/admin" className="text-slate-900">Dashboard</Link>
                            <Link href="/admin/reports" className="hover:text-slate-900">Reports</Link>
                            <Link href="/admin/resources" className="bg-blue-600 text-white px-3 py-1 rounded-full">Resources</Link>
                            <Link href="/admin/profile" className="hover:text-slate-900">Profile</Link>
                        </>
                    ) : (
                        <>
                            <Link href="/volunteer/dashboard" className="text-slate-900">Dashboard</Link>
                            <Link href="/volunteer/tasks" className="hover:text-slate-900">My Tasks</Link>
                            <Link href="/volunteer/profile" className="hover:text-slate-900">Profile</Link>
                        </>
                    )}
                </div>
            </div>
            <Link href="/login" className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors">
                <LogOut size={16} /> Logout
            </Link>
        </nav>
    );
}
