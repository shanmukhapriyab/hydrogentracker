import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useSocket } from '../context/SocketContext';
import StorageGauge from '../components/StorageGauge';
import ShipmentList from '../components/ShipmentList';
import ShipmentMap from '../components/ShipmentMap';

export default function LogisticsDashboard() {
  const { socket } = useSocket();
  const [storageTanks, setStorageTanks] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ storageId: '', customerId: '', vehicleId: '', driverName: '', quantityKg: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/api/storage').then((res) => setStorageTanks(res.data));
    api.get('/api/customers').then((res) => setCustomers(res.data));
    api.get('/api/shipments').then((res) => setShipments(res.data));
  }, []);

  useEffect(() => {
    if (!socket) return;
    function onStorageUpdate(tank) {
      setStorageTanks((prev) => prev.map((t) => (t._id === tank._id ? tank : t)));
    }
    function onShipmentCreated(shipment) {
      setShipments((prev) => [shipment, ...prev]);
    }
    function onShipmentUpdate(shipment) {
      setShipments((prev) => prev.map((s) => (s._id === shipment._id ? shipment : s)));
      setSelected((sel) => (sel && sel._id === shipment._id ? shipment : sel));
    }
    function onLocationUpdate(payload) {
      setShipments((prev) =>
        prev.map((s) =>
          s._id === payload.shipmentId
            ? { ...s, currentLocation: payload.currentLocation, status: payload.status, currentWaypointIndex: payload.currentWaypointIndex }
            : s
        )
      );
      setSelected((sel) =>
        sel && sel._id === payload.shipmentId
          ? { ...sel, currentLocation: payload.currentLocation, status: payload.status }
          : sel
      );
    }

    socket.on('storage-update', onStorageUpdate);
    socket.on('shipment-created', onShipmentCreated);
    socket.on('shipment-update', onShipmentUpdate);
    socket.on('shipment-location-update', onLocationUpdate);
    return () => {
      socket.off('storage-update', onStorageUpdate);
      socket.off('shipment-created', onShipmentCreated);
      socket.off('shipment-update', onShipmentUpdate);
      socket.off('shipment-location-update', onLocationUpdate);
    };
  }, [socket]);

  async function handleDispatch(e) {
    e.preventDefault();
    setError('');

    const storage = storageTanks.find((t) => t._id === form.storageId);
    const customer = customers.find((c) => c._id === form.customerId);
    if (!storage || !customer || !form.quantityKg) {
      setError('Select a storage tank, a customer, and a quantity.');
      return;
    }

    // build a simple straight-line route with a few interpolated waypoints
    const steps = 5;
    const route = Array.from({ length: steps + 1 }, (_, i) => ({
      lat: storage.location.lat + ((customer.location.lat - storage.location.lat) * i) / steps,
      lng: storage.location.lng + ((customer.location.lng - storage.location.lng) * i) / steps
    }));

    try {
      const { data } = await api.post('/api/shipments', {
        storageId: form.storageId,
        customerId: form.customerId,
        vehicleId: form.vehicleId,
        driverName: form.driverName,
        quantityKg: Number(form.quantityKg),
        route
      });
      setShipments((prev) => [data, ...prev]);
      setSelected(data);
      setForm({ storageId: '', customerId: '', vehicleId: '', driverName: '', quantityKg: '' });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to dispatch shipment');
    }
  }

  return (
    <div>
      <h1>Logistics dashboard</h1>

      <div className="grid grid-3">
        {storageTanks.map((tank) => (
          <StorageGauge key={tank._id} tank={tank} />
        ))}
      </div>

      <div className="card">
        <h2>Dispatch a shipment</h2>
        <form onSubmit={handleDispatch}>
          <div className="grid grid-2">
            <div>
              <label>From storage tank</label>
              <select value={form.storageId} onChange={(e) => setForm((f) => ({ ...f, storageId: e.target.value }))}>
                <option value="">Select tank…</option>
                {storageTanks.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.facilityName} — {Math.round(t.currentLevelKg)} kg available
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label>To customer</label>
              <select value={form.customerId} onChange={(e) => setForm((f) => ({ ...f, customerId: e.target.value }))}>
                <option value="">Select customer…</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.companyName}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-3">
            <div>
              <label>Vehicle ID</label>
              <input value={form.vehicleId} onChange={(e) => setForm((f) => ({ ...f, vehicleId: e.target.value }))} />
            </div>
            <div>
              <label>Driver name</label>
              <input value={form.driverName} onChange={(e) => setForm((f) => ({ ...f, driverName: e.target.value }))} />
            </div>
            <div>
              <label>Quantity (kg)</label>
              <input
                type="number"
                min="0"
                value={form.quantityKg}
                onChange={(e) => setForm((f) => ({ ...f, quantityKg: e.target.value }))}
              />
            </div>
          </div>
          {error && <div className="error-text">{error}</div>}
          <button className="btn" type="submit" style={{ marginTop: 16 }}>
            Dispatch shipment
          </button>
        </form>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h2>Shipments</h2>
          <ShipmentList shipments={shipments} onSelect={setSelected} selectedId={selected?._id} />
        </div>
        <div className="card">
          <h2>Live tracking {selected ? `— ${selected.shipmentCode}` : ''}</h2>
          <ShipmentMap shipment={selected} />
        </div>
      </div>
    </div>
  );
}
