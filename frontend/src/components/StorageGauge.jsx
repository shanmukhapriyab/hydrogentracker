export default function StorageGauge({ tank }) {
  const pct = tank.capacityKg ? (tank.currentLevelKg / tank.capacityKg) * 100 : 0;
  const level = pct >= (tank.safetyThresholdPct || 90) ? 'danger' : pct >= 70 ? 'warning' : '';

  return (
    <div className="card">
      <h3>{tank.facilityName}</h3>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span className="stat">{Math.round(tank.currentLevelKg).toLocaleString()} kg</span>
        <span style={{ color: 'var(--text-muted)', fontSize: 13, fontFamily: 'var(--font-mono)' }}>
          / {tank.capacityKg.toLocaleString()} kg
        </span>
      </div>
      <div className="gauge-track">
        <div className={`gauge-fill ${level}`} style={{ width: `${Math.min(100, pct).toFixed(1)}%` }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, fontSize: 12, color: 'var(--text-muted)' }}>
        <span>{tank.tankId}</span>
        <span>{tank.pressureBar ?? '—'} bar · {tank.temperatureC ?? '—'}°C</span>
      </div>
      {level === 'danger' && (
        <div style={{ marginTop: 8, fontSize: 12, color: 'var(--red)' }}>
          Above safety threshold ({tank.safetyThresholdPct}%)
        </div>
      )}
    </div>
  );
}
