'use client';

import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useState } from 'react';
import L from 'leaflet';
import RecenterMap from './RecenterMap';

// Fix for default marker icon
const createIcon = (color: string) => L.icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const icons = {
    CRITICAL: createIcon('red'),
    HIGH: createIcon('orange'),
    MEDIUM: createIcon('gold'),
    LOW: createIcon('blue'),
    DEFAULT: createIcon('blue')
};

// User location icon (Blue dot style)
const userIcon = L.divIcon({
    className: 'bg-blue-600 w-4 h-4 rounded-full border-2 border-white shadow-lg',
    iconSize: [16, 16],
    iconAnchor: [8, 8],
});

interface Report {
    id: number;
    latitude: number;
    longitude: number;
    description: string;
    report_type: string;
    severity: string;
    created_at: string;
}

interface MapProps {
    targetLat?: number;
    targetLng?: number;
    showRoute?: boolean;
}

// Component to handle map view updates
function MapUpdater({ targetLat, targetLng, showRoute }: MapProps) {
    const map = useMap();

    useEffect(() => {
        if (targetLat && targetLng) {
            map.setView([targetLat, targetLng], 14);
            if (showRoute) {
                // Fit bounds to include both user (mock) and target
                // Note: ideally we'd pass user location here for accurate bounds
                /* 
                const bounds = L.latLngBounds([
                    [userLat, userLng],
                    [targetLat, targetLng]
                ]);
                map.fitBounds(bounds, { padding: [50, 50] });
                */
            }
        }
    }, [targetLat, targetLng, showRoute, map]);

    return null;
}

export default function MapComponent({ targetLat, targetLng, showRoute }: MapProps) {
    const [reports, setReports] = useState<Report[]>([]);
    const [userLocation, setUserLocation] = useState<{ lat: number, lng: number } | null>(null);

    // Default fallback
    const defaultLat = 20.5937;
    const defaultLng = 78.9629;

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.watchPosition(
                (position) => {
                    setUserLocation({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    });
                },
                (error) => {
                    console.error("Geolocation error:", error);
                    // Fallback to default
                    setUserLocation({ lat: defaultLat, lng: defaultLng });
                }
            );
        } else {
            setUserLocation({ lat: defaultLat, lng: defaultLng });
        }
    }, []);

    useEffect(() => {
        fetch('http://127.0.0.1:8000/api/reports/')
            .then(res => res.json())
            .then(data => setReports(data))
            .catch(err => console.error('Failed to fetch reports:', err));
    }, []);

    useEffect(() => {
        const socket = new WebSocket('ws://127.0.0.1:8000/ws/reports/');
        
        socket.onopen = () => console.log('WebSocket connected to live reports');
        
        socket.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.report) {
                    console.log('Received live report:', data.report);
                    // Add new report at the beginning to render
                    setReports((prev) => [data.report, ...prev]);
                }
            } catch (err) {
                console.error('Error parsing websocket message:', err);
            }
        };

        socket.onerror = (error) => console.error('WebSocket error:', error);
        
        socket.onclose = () => console.log('WebSocket disconnected');

        return () => {
            socket.close();
        };
    }, []);

    return (
        <MapContainer center={[defaultLat, defaultLng]} zoom={14} style={{ height: '100%', width: '100%' }}>
            {/* Satellite Mode: Esri World Imagery */}
            <TileLayer
                attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
            {/* Optional: Add labels on top of satellite */}
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://stamen-tiles-{s}.a.ssl.fastly.net/toner-labels/{z}/{x}/{y}{r}.png"
                opacity={0.7}
            />

            <MapUpdater targetLat={targetLat} targetLng={targetLng} showRoute={showRoute} />

            {/* User Location Marker */}
            {userLocation && (
                <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
                    <Popup>You are here</Popup>
                </Marker>
            )}

            {/* Auto-center map on user if no target is active */}
            {!targetLat && userLocation && <RecenterMap lat={userLocation.lat} lng={userLocation.lng} zoom={14} />}

            {/* Route Line */}
            {showRoute && targetLat && targetLng && userLocation && (
                <Polyline
                    positions={[
                        [userLocation.lat, userLocation.lng],
                        [targetLat, targetLng]
                    ]}
                    pathOptions={{ color: 'blue', weight: 4, dashArray: '10, 10', opacity: 0.8 }}
                />
            )}

            {reports.map((report) => (
                <Marker
                    key={report.id}
                    position={[report.latitude, report.longitude]}
                    icon={icons[report.severity.toUpperCase() as keyof typeof icons] || icons.DEFAULT}
                >
                    <Popup>
                        <div className="p-2">
                            <h3 className="font-bold text-lg">{report.report_type}</h3>
                            <span className={`text-xs font-bold px-2 py-1 rounded text-white ${report.severity === 'CRITICAL' ? 'bg-red-600' :
                                report.severity === 'HIGH' ? 'bg-orange-500' :
                                    report.severity === 'MEDIUM' ? 'bg-yellow-500' : 'bg-blue-500'
                                }`}>
                                {report.severity}
                            </span>
                            <p className="mt-2 text-sm text-gray-600">{report.description}</p>
                            <p className="text-xs text-gray-400 mt-1">{new Date(report.created_at).toLocaleString()}</p>
                        </div>
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    );
}
