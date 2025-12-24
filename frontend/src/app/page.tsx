import Link from 'next/link';
import { AlertTriangle, Map, Users, HeartHandshake } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Hero Section */}
      <header className="relative overflow-hidden bg-white border-b border-slate-200">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-teal-50 z-0" />
        <div className="container mx-auto px-6 pt-6 pb-24 relative z-10">
          <nav className="flex justify-between items-center mb-16">
            <div className="text-2xl font-bold tracking-tight flex items-center gap-2 text-blue-900">
              <HeartHandshake className="text-blue-600" />
              <span>Disaster Relief</span>
            </div>
            <div className="flex gap-8 text-sm font-medium text-slate-600">
              <Link href="/map" className="hover:text-blue-600 transition-colors">Live Map</Link>
              <Link href="/volunteer" className="hover:text-blue-600 transition-colors">Volunteer</Link>
              <Link href="/donate" className="hover:text-blue-600 transition-colors">Donate</Link>
              <Link href="/login" className="hover:text-blue-600 transition-colors">Login</Link>
            </div>
          </nav>

          <div className="max-w-3xl">
            <h1 className="text-6xl font-extrabold tracking-tight mb-6 leading-tight text-slate-900">
              Rapid Response, <br />
              <span className="text-blue-600">
                Powered by Humanity.
              </span>
            </h1>
            <p className="text-xl text-slate-600 mb-10 leading-relaxed">
              Crowdsourced disaster relief coordination. Report incidents in real-time,
              view verified safe zones, and mobilize resources where they are needed most.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link href="/report"
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full font-bold transition-all transform hover:scale-105 flex items-center gap-2 shadow-lg shadow-blue-600/20">
                <AlertTriangle size={20} />
                Report Emergency
              </Link>
              <Link href="/map"
                className="bg-white hover:bg-slate-50 text-slate-700 px-8 py-4 rounded-full font-bold transition-all flex items-center gap-2 border border-slate-200 shadow-sm hover:shadow-md">
                <Map size={20} />
                View Live Map
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Features Grid */}
      <section className="py-24 bg-slate-50">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<AlertTriangle className="text-red-500" size={32} />}
              title="Real-Time Reporting"
              desc="Instant incident reporting with geolocation and AI-verified image analysis."
            />
            <FeatureCard
              icon={<Map className="text-blue-500" size={32} />}
              title="Interactive Mapping"
              desc="Live visualization of danger zones, safe havens, and resource distribution centers."
            />
            <FeatureCard
              icon={<Users className="text-emerald-500" size={32} />}
              title="Volunteer Mobilization"
              desc="Smart matching of volunteers to tasks based on skills, location, and urgency."
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="p-8 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-all group">
      <div className="mb-6 p-4 bg-slate-50 rounded-xl w-fit group-hover:bg-blue-50 transition-colors">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-3 text-slate-900">{title}</h3>
      <p className="text-slate-600 leading-relaxed">{desc}</p>
    </div>
  );
}
