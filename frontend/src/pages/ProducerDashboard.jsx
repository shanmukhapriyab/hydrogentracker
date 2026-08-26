import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useSocket } from '../context/SocketContext';
import ProductionForm from '../components/ProductionForm';
import StorageGauge from '../components/StorageGauge';

export default function ProducerDashboard() {
  const { socket } = useSocket();
  const [storageTanks, setStorageTanks] = useState([]);
  const [productionLog, setProductionLog] = useState([]);

  useEffect(() => {
    api.get('/api/storage').then((res) => setStorageTanks(res.data));
    api.get('/api/production').then((res) => setProductionLog(res.data));
  }, []);

  useEffect(() => {
    if (!socket) return;
    function onStorageUpdate(tank) {
      setStorageTanks((prev) => prev.map((t) => (t._id === tank._id ? tank : t)));
    }
    socket.on('storage-update', onStorageUpdate);
    return () => socket.off('storage-update', onStorageUpdate);
  }, [socket]);

  function handleCreated(entry) {
    setProductionLog((prev) => [entry, ...prev]);
    api.get('/api/storage').then((res) => setStorageTanks(res.data));
  }

  return (
    <div>
      <h1>Production dashboard</h1>

      <div className="grid grid-3">
        {storageTanks.map((tank) => (
          <StorageGauge key={tank._id} tank={tank} />
        ))}
      </div>

      <div className="card">
        <h2>Log a new production batch</h2>
        <ProductionForm storageOptions={storageTanks} onCreated={handleCreated} />
      </div>

      <div className="card">
        <h2>Recent batches</h2>
        <table>
          <thead>
            <tr>
              <th>Batch</th>
              <th>Plant</th>
              <th>Qty (kg)</th>
              <th>Purity</th>
              <th>Source</th>
              <th>Logged</th>
            </tr>
          </thead>
          <tbody>
            {productionLog.map((p) => (
              <tr key={p._id}>
                <td>{p.batchId}</td>
                <td>{p.plantId}</td>
                <td>{p.quantityKg}</td>
                <td>{p.purity}%</td>
                <td>{p.energySource}</td>
                <td>{new Date(p.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
