import { useState } from 'react';
import api from '../api/axios';

export default function ProductionForm({ storageOptions, onCreated }) {
  const [form, setForm] = useState({
    plantId: '',
    batchId: '',
    quantityKg: '',
    purity: 99.5,
    energySource: 'solar',
    costPerKg: '',
    storageId: storageOptions?.[0]?._id || ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.plantId || !form.batchId || !form.quantityKg || Number(form.quantityKg) <= 0) {
      setError('Plant ID, batch ID and a positive quantity are required.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/api/production', {
        ...form,
        quantityKg: Number(form.quantityKg),
        purity: Number(form.purity),
        costPerKg: Number(form.costPerKg) || 0
      });
      onCreated?.(data);
      setForm((f) => ({ ...f, batchId: '', quantityKg: '', costPerKg: '' }));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to log production');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-2">
        <div>
          <label>Plant ID</label>
          <input value={form.plantId} onChange={(e) => update('plantId', e.target.value)} placeholder="PLANT-CHN-01" />
        </div>
        <div>
          <label>Batch ID</label>
          <input value={form.batchId} onChange={(e) => update('batchId', e.target.value)} placeholder="BATCH-1006" />
        </div>
      </div>
      <div className="grid grid-3">
        <div>
          <label>Quantity (kg)</label>
          <input
            type="number"
            min="0"
            value={form.quantityKg}
            onChange={(e) => update('quantityKg', e.target.value)}
          />
        </div>
        <div>
          <label>Purity (%)</label>
          <input
            type="number"
            min="0"
            max="100"
            step="0.1"
            value={form.purity}
            onChange={(e) => update('purity', e.target.value)}
          />
        </div>
        <div>
          <label>Cost per kg</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.costPerKg}
            onChange={(e) => update('costPerKg', e.target.value)}
          />
        </div>
      </div>
      <div className="grid grid-2">
        <div>
          <label>Energy source</label>
          <select value={form.energySource} onChange={(e) => update('energySource', e.target.value)}>
            <option value="solar">Solar</option>
            <option value="wind">Wind</option>
            <option value="hydro">Hydro</option>
            <option value="grid">Grid</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label>Send to storage tank</label>
          <select value={form.storageId} onChange={(e) => update('storageId', e.target.value)}>
            {storageOptions?.map((t) => (
              <option key={t._id} value={t._id}>
                {t.facilityName} — {t.tankId}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="error-text">{error}</div>}

      <button className="btn" type="submit" style={{ marginTop: 16 }} disabled={submitting}>
        {submitting ? 'Logging…' : 'Log production batch'}
      </button>
    </form>
  );
}
