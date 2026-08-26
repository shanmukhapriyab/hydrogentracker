export default function ShipmentList({ shipments, onSelect, selectedId }) {
  if (!shipments.length) {
    return <p style={{ color: 'var(--text-muted)' }}>No shipments yet.</p>;
  }

  return (
    <table>
      <thead>
        <tr>
          <th>Shipment</th>
          <th>Customer</th>
          <th>Qty (kg)</th>
          <th>Vehicle</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {shipments.map((s) => (
          <tr
            key={s._id}
            onClick={() => onSelect?.(s)}
            style={{
              cursor: onSelect ? 'pointer' : 'default',
              background: selectedId === s._id ? 'var(--bg-panel-raised)' : 'transparent'
            }}
          >
            <td>{s.shipmentCode}</td>
            <td>{s.customerId?.companyName || '—'}</td>
            <td>{s.quantityKg}</td>
            <td>{s.vehicleId}</td>
            <td>
              <span className={`pill pill-${s.status}`}>{s.status}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
