import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup } from 'react-leaflet';
import L from 'leaflet';
import { useSocket } from '../context/SocketContext';

// default Leaflet marker icons don't load correctly with bundlers - point them at CDN assets
const truckIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

export default function ShipmentMap({ shipment }) {
  const { socket } = useSocket();
  const [location, setLocation] = useState(shipment?.currentLocation);

  useEffect(() => {
    setLocation(shipment?.currentLocation);
  }, [shipment?._id, shipment?.currentLocation]);

  useEffect(() => {
    if (!socket) return;
    function handleLocationUpdate(payload) {
      if (payload.shipmentId === shipment?._id) {
        setLocation(payload.currentLocation);
      }
    }
    socket.on('shipment-location-update', handleLocationUpdate);
    return () => socket.off('shipment-location-update', handleLocationUpdate);
  }, [socket, shipment?._id]);

  if (!shipment || !shipment.route?.length) {
    return <p style={{ color: 'var(--text-muted)' }}>Select a shipment to view its live location.</p>;
  }

  const positions = shipment.route.map((p) => [p.lat, p.lng]);
  const current = location ? [location.lat, location.lng] : positions[0];

  return (
    <div style={{ borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' }}>
      <MapContainer center={current} zoom={12} style={{ height: 360, width: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />
        <Polyline positions={positions} color="#35c9dc" weight={3} opacity={0.6} />
        <Marker position={current} icon={truckIcon}>
          <Popup>
            {shipment.shipmentCode} — {shipment.status}
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
