import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { format } from 'date-fns';

export interface ChartDataPoint {
  time: string;
  actual: number | null;
  forecast: number | null;
}

interface ChartProps {
  data: ChartDataPoint[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'var(--bg-tertiary)',
        border: '1px solid var(--border-color)',
        padding: '12px',
        borderRadius: '8px',
        color: 'var(--text-primary)',
        boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
      }}>
        <p style={{ margin: '0 0 8px 0', fontWeight: 600, color: 'var(--text-secondary)' }}>
          {format(new Date(label), 'dd MMM yyyy HH:mm')}
        </p>
        {payload.map((entry: any, index: number) => (
          <p key={index} style={{ margin: '4px 0', color: entry.color, display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
            <span>{entry.name}:</span>
            <span style={{ fontWeight: 600 }}>
              {entry.value !== null ? entry.value.toLocaleString() + ' MW' : 'N/A'}
            </span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const Chart: React.FC<ChartProps> = ({ data }) => {
  return (
    <div style={{ width: '100%', height: 400 }}>
      {data.length === 0 ? (
        <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
          No data available for the selected period.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
            <XAxis 
              dataKey="time" 
              stroke="var(--text-secondary)" 
              tickFormatter={(tick) => {
                try {
                  return format(new Date(tick), 'dd MMM HH:mm');
                } catch {
                  return tick;
                }
              }}
              minTickGap={50}
            />
            <YAxis 
              stroke="var(--text-secondary)"
              tickFormatter={(tick) => `${tick}`}
              domain={['auto', 'auto']}
              width={60}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="actual"
              name="Actual Generation"
              stroke="var(--accent-primary)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6, fill: 'var(--accent-primary)', stroke: 'var(--bg-primary)', strokeWidth: 2 }}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="forecast"
              name="Forecasted Generation"
              stroke="var(--accent-secondary)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6, fill: 'var(--accent-secondary)', stroke: 'var(--bg-primary)', strokeWidth: 2 }}
              connectNulls={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default Chart;
