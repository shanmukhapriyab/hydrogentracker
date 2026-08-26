import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function ForecastChart({ history, forecast }) {
  if (!history?.length) {
    return <p style={{ color: 'var(--text-muted)' }}>Not enough delivery history to forecast yet.</p>;
  }

  const merged = [
    ...history.map((h) => ({ date: h.date, actual: h.quantityKg })),
    ...forecast.map((f) => ({ date: f.date, predicted: f.predictedKg }))
  ];

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={merged}>
        <CartesianGrid stroke="#263135" strokeDasharray="3 3" />
        <XAxis dataKey="date" stroke="#6b7b80" fontSize={11} />
        <YAxis stroke="#6b7b80" fontSize={11} />
        <Tooltip contentStyle={{ background: '#1b2529', border: '1px solid #37454a', fontSize: 12 }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Line type="monotone" dataKey="actual" stroke="#35c9dc" strokeWidth={2} dot={false} name="Actual demand (kg)" />
        <Line
          type="monotone"
          dataKey="predicted"
          stroke="#e0a13a"
          strokeWidth={2}
          strokeDasharray="5 4"
          dot={false}
          name="Predicted demand (kg)"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
