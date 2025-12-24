'use client';

import dynamic from 'next/dynamic';
import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';

export default function MapPage() {
    const searchParams = useSearchParams();
    const targetLat = searchParams.get('targetLat');
    const targetLng = searchParams.get('targetLng');
    const showRoute = searchParams.get('showRoute') === 'true';

    const Map = useMemo(() => dynamic(
        () => import('../../components/Map'),
        {
            loading: () => <div className="flex items-center justify-center h-full text-white">Loading Map...</div>,
            ssr: false
        }
    ), []);

    return (
        <div className="h-screen w-screen bg-slate-50 flex flex-col">
            <header className="bg-white p-4 border-b border-slate-200 flex justify-between items-center z-10 shadow-sm">
                <div className="flex items-center gap-4">
                    <a href="/" className="text-slate-500 hover:text-blue-600 transition-colors">
                        ← Back
                    </a>
                    <h1 className="text-xl font-bold text-slate-900">Live Disaster Map</h1>
                </div>
                <div className="flex gap-4 text-sm">
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-red-600"></span>
                        <span className="text-slate-600">Critical</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-orange-500"></span>
                        <span className="text-slate-600">High</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
                        <span className="text-slate-600">Medium</span>
                    </div>
                </div>
            </header>
            <div className="flex-1 relative">
                <Map
                    targetLat={targetLat ? parseFloat(targetLat) : undefined}
                    targetLng={targetLng ? parseFloat(targetLng) : undefined}
                    showRoute={showRoute}
                />
            </div>
        </div>
    );
}
