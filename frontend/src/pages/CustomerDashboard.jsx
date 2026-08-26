import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import ShipmentList from '../components/ShipmentList';
import ShipmentMap from '../components/ShipmentMap';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [customerId, setCustomerId] = useState(null);
  const [shipments, setShipments] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get('/api/customers').then((res) => {
      const mine = res.data.find((c) => c.userId === user.id || c.userId?._id === user.id);
      setCustomerId(mine?._id || null);
    });
  }, [user.id]);

  useEffect(() => {
    if (!customerId) return;
    api.get(`/api/shipments?customerId=${customerId}`).then((res) => setShipments(res.data));
    api.get(`/api/deliveries?customerId=${customerId}`).then((res) => setDeliveries(res.data));
  }, [customerId]);

  useEffect(() => {
    if (!socket) return;
    function onLocationUpdate(payload) {
      setShipments((prev) =>
        prev.map((s) =>
          s._id === payload.shipmentId ? { ...s, currentLocation: payload.currentLocation, status: payload.status } : s
        )
      );
      setSelected((sel) =>
        sel && sel._id === payload.shipmentId ? { ...sel, currentLocation: payload.currentLocation, status: payload.status } : sel
      );
    }
    function onDeliveryCreated() {
      if (customerId) api.get(`/api/deliveries?customerId=${customerId}`).then((res) => setDeliveries(res.data));
    }
    socket.on('shipment-location-update', onLocationUpdate);
    socket.on('delivery-created', onDeliveryCreated);
    return () => {
      socket.off('shipment-location-update', onLocationUpdate);
      socket.off('delivery-created', onDeliveryCreated);
    };
  }, [socket, customerId]);

  return (
    <div>
      <h1>Your shipments</h1>

      <div className="grid grid-2">
        <div className="card">
          <h2>Order status</h2>
          <ShipmentList shipments={shipments} onSelect={setSelected} selectedId={selected?._id} />
        </div>
        <div className="card">
          <h2>Track live {selected ? `— ${selected.shipmentCode}` : ''}</h2>
          <ShipmentMap shipment={selected} />
        </div>
      </div>

      <div className="card">
        <h2>Delivery history</h2>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Ordered (kg)</th>
              <th>Delivered (kg)</th>
            </tr>
          </thead>
          <tbody>
            {deliveries.map((d) => (
              <tr key={d._id}>
                <td>{new Date(d.deliveredAt).toLocaleDateString()}</td>
                <td>{d.quantityOrderedKg}</td>
                <td>{d.quantityDeliveredKg}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
