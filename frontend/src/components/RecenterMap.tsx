import { useMap } from 'react-leaflet';
import { useEffect } from 'react';

export default function RecenterMap({ lat, lng, zoom }: { lat: number; lng: number, zoom?: number }) {
    const map = useMap();
    useEffect(() => {
        map.setView([lat, lng], zoom || map.getZoom());
    }, [lat, lng, zoom, map]);
    return null;
}
