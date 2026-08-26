// Lightweight forecasting: no external ML service needed.
// Groups past deliveries by day/week and projects forward using a simple
// linear regression over the time series. Good enough to demonstrate
// "customer demand forecasting" without a heavy ML pipeline.

function linearRegression(points) {
  // points: [{ x: index, y: quantity }]
  const n = points.length;
  if (n === 0) return { slope: 0, intercept: 0 };

  const sumX = points.reduce((s, p) => s + p.x, 0);
  const sumY = points.reduce((s, p) => s + p.y, 0);
  const sumXY = points.reduce((s, p) => s + p.x * p.y, 0);
  const sumXX = points.reduce((s, p) => s + p.x * p.x, 0);

  const denom = n * sumXX - sumX * sumX;
  const slope = denom === 0 ? 0 : (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;

  return { slope, intercept };
}

// deliveries: array of { deliveredAt, quantityDeliveredKg } sorted ascending by date
// groups them into daily buckets, fills gaps with 0, then forecasts `daysAhead` more days
function forecastDemand(deliveries, daysAhead = 7) {
  if (!deliveries.length) {
    return { history: [], forecast: [], message: 'Not enough delivery history yet' };
  }

  const dayMs = 24 * 60 * 60 * 1000;
  const firstDay = new Date(deliveries[0].deliveredAt).setHours(0, 0, 0, 0);
  const lastDay = new Date(deliveries[deliveries.length - 1].deliveredAt).setHours(0, 0, 0, 0);
  const totalDays = Math.max(1, Math.round((lastDay - firstDay) / dayMs) + 1);

  const buckets = new Array(totalDays).fill(0);
  deliveries.forEach((d) => {
    const day = new Date(d.deliveredAt).setHours(0, 0, 0, 0);
    const idx = Math.round((day - firstDay) / dayMs);
    if (idx >= 0 && idx < totalDays) buckets[idx] += d.quantityDeliveredKg;
  });

  const points = buckets.map((y, x) => ({ x, y }));
  const { slope, intercept } = linearRegression(points);

  const history = buckets.map((y, i) => ({
    date: new Date(firstDay + i * dayMs).toISOString().slice(0, 10),
    quantityKg: Math.round(y)
  }));

  const forecast = [];
  for (let i = 0; i < daysAhead; i++) {
    const x = totalDays + i;
    const predicted = Math.max(0, Math.round(slope * x + intercept));
    forecast.push({
      date: new Date(firstDay + x * dayMs).toISOString().slice(0, 10),
      predictedKg: predicted
    });
  }

  return { history, forecast, trend: slope >= 0 ? 'increasing' : 'decreasing' };
}

module.exports = { forecastDemand };
