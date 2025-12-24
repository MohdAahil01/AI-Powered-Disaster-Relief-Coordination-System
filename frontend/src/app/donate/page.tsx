'use client';

import { useState } from 'react';
import { Heart, Gift, CheckCircle, ArrowLeft, QrCode } from 'lucide-react';
import Link from 'next/link';

export default function DonatePage() {
    const [status, setStatus] = useState('idle');
    const [donationType, setDonationType] = useState<'supplies' | 'money'>('supplies');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus('submitting');

        try {
            const res = await fetch('http://127.0.0.1:8000/api/donations/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    donor_name: (e.target as any).donor_name.value,
                    item_name: (e.target as any).item_type.value,
                    quantity: parseInt((e.target as any).quantity.value),
                }),
            });

            if (res.ok) {
                setStatus('success');
            } else {
                setStatus('idle'); // Handle error better in real app
                alert('Failed to submit donation');
            }
        } catch (error) {
            console.error(error);
            setStatus('idle');
            alert('Connection error');
        }
    };

    if (status === 'success') {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
                <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md w-full">
                    <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="text-emerald-600" size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Thank You!</h2>
                    <p className="text-slate-600 mb-8">Your donation pledge has been recorded. A coordinator will contact you shortly.</p>
                    <Link href="/" className="text-blue-600 font-bold hover:underline">Return Home</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6 flex justify-center items-center">
            <div className="max-w-lg w-full bg-white rounded-2xl p-8 border border-slate-200 shadow-xl">
                <Link href="/" className="flex items-center gap-2 text-slate-500 hover:text-blue-600 mb-6 text-sm font-medium transition-colors">
                    <ArrowLeft size={16} /> Back to Home
                </Link>

                <div className="flex items-center gap-3 mb-8">
                    <div className="bg-red-50 p-3 rounded-full">
                        <Heart className="text-red-500" size={24} />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">Make a Donation</h1>
                </div>

                {/* Donation Type Toggle */}
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl mb-8">
                    <button
                        onClick={() => setDonationType('supplies')}
                        className={`py-3 text-sm font-bold rounded-lg transition-all ${donationType === 'supplies' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Donate Supplies
                    </button>
                    <button
                        onClick={() => setDonationType('money')}
                        className={`py-3 text-sm font-bold rounded-lg transition-all ${donationType === 'money' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Donate Money
                    </button>
                </div>

                {donationType === 'money' ? (
                    <div className="text-center space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center justify-center">
                            {/* QR Code */}
                            <div className="bg-white p-2 rounded-lg shadow-sm border border-slate-200 mb-4 flex items-center justify-center overflow-hidden">
                                <img
                                    src="/donation-qr.jpg"
                                    alt="Donation QR Code"
                                    className="w-48 h-auto object-contain"
                                />
                            </div>
                            <p className="text-sm font-bold text-slate-900">Scan to Donate via UPI/App</p>
                            <p className="text-xs text-slate-500 mt-1">Support our relief operations directly.</p>
                        </div>

                        <div className="bg-blue-50 text-blue-800 p-4 rounded-lg text-sm">
                            <p className="font-bold mb-1">Bank Transfer Details</p>
                            <p>Account: Disaster Relief Fund</p>
                            <p>Acct No: 0096000100632599</p>
                            <p>IFSC: PUB0096000</p>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-2">Your Name</label>
                            <input type="text" name="donor_name" className="w-full p-3 border border-slate-200 rounded-lg" required placeholder="Jane Doe" />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-600 mb-2">Item Type</label>
                                <select name="item_type" className="w-full p-3 border border-slate-200 rounded-lg">
                                    <option value="WATER">Water</option>
                                    <option value="FOOD">Food</option>
                                    <option value="MEDICAL_KITS">Medical Supplies</option>
                                    <option value="CLOTHING">Clothing</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-600 mb-2">Quantity</label>
                                <input type="number" name="quantity" className="w-full p-3 border border-slate-200 rounded-lg" required placeholder="10" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-2">Description</label>
                            <textarea className="w-full p-3 border border-slate-200 rounded-lg h-24" placeholder="Details about the items..."></textarea>
                        </div>

                        <button
                            type="submit"
                            disabled={status === 'submitting'}
                            className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-red-500/20"
                        >
                            {status === 'submitting' ? 'Processing...' : (
                                <>
                                    <Gift size={20} /> Pledge Donation
                                </>
                            )}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
