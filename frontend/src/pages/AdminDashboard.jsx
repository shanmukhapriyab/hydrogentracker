import { useEffect, useState } from 'react';
import api from '../api/axios';
import StorageGauge from '../components/StorageGauge';
import ShipmentList from '../components/ShipmentList';
import ForecastChart from '../components/ForecastChart';

export default function AdminDashboard() {
  const [storageTanks, setStorageTanks] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [production, setProduction] = useState([]);
  const [forecast, setForecast] = useState({ history: [], forecast: [] });

  useEffect(() => {
    api.get('/api/storage').then((res) => setStorageTanks(res.data));
    api.get('/api/shipments').then((res) => setShipments(res.data));
    api.get('/api/production').then((res) => setProduction(res.data));
    api.get('/api/forecast').then((res) => setForecast(res.data));
  }, []);

  const totalProducedKg = production.reduce((sum, p) => sum + p.quantityKg, 0);
  const totalStoredKg = storageTanks.reduce((sum, t) => sum + t.currentLevelKg, 0);
  const activeShipments = shipments.filter((s) => ['dispatched', 'in-transit'].includes(s.status)).length;

  return (
    <div>
      <h1>Admin overview</h1>

      <div className="grid grid-3">
        <div className="card">
          <div className="stat">{totalProducedKg.toLocaleString()} kg</div>
          <div className="stat-label">Total produced</div>
        </div>
        <div className="card">
          <div className="stat">{Math.round(totalStoredKg).toLocaleString()} kg</div>
          <div className="stat-label">Currently in storage</div>
        </div>
        <div className="card">
          <div className="stat">{activeShipments}</div>
          <div className="stat-label">Active shipments</div>
        </div>
      </div>

      <div className="grid grid-3">
        {storageTanks.map((tank) => (
          <StorageGauge key={tank._id} tank={tank} />
        ))}
      </div>

      <div className="card">
        <h2>Demand forecast (next 7 days)</h2>
        <ForecastChart history={forecast.history} forecast={forecast.forecast} />
      </div>

      <div className="card">
        <h2>All shipments</h2>
        <ShipmentList shipments={shipments} />
      </div>
    </div>
  );
}
