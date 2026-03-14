import React from 'react';
import {
  AreaChart,
  Area,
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

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number | null;
    color: string;
  }>;
  label?: string | number;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'rgba(15, 23, 42, 0.8)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '16px',
        borderRadius: '12px',
        color: 'var(--text-primary)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
      }}>
        <p style={{ margin: '0 0 12px 0', fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
          {format(new Date(label as string | number), 'dd MMM yyyy HH:mm')}
        </p>
        {payload.map((entry, index) => (
          <p key={index} style={{ margin: '6px 0', color: entry.color, display: 'flex', justifyContent: 'space-between', gap: '24px', fontSize: '0.9rem' }}>
            <span style={{ opacity: 0.9 }}>{entry.name}:</span>
            <span style={{ fontWeight: 700 }}>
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
          <AreaChart
            data={data}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <defs>
              <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--accent-secondary)" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="var(--accent-secondary)" stopOpacity={0}/>
              </linearGradient>
            </defs>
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
              tickLine={false}
              axisLine={false}
              dy={10}
            />
            <YAxis 
              stroke="var(--text-secondary)"
              tickFormatter={(tick) => `${tick}`}
              domain={['auto', 'auto']}
              width={60}
              tickLine={false}
              axisLine={false}
              dx={-10}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1, strokeDasharray: '4 4' }} />
            <Area
              type="monotone"
              dataKey="actual"
              name="Actual Generation"
              stroke="var(--accent-primary)"
              fillOpacity={1}
              fill="url(#colorActual)"
              strokeWidth={3}
              activeDot={{ r: 6, fill: 'var(--accent-primary)', stroke: 'var(--bg-primary)', strokeWidth: 3 }}
              isAnimationActive={true}
            />
            <Area
              type="monotone"
              dataKey="forecast"
              name="Forecasted Generation"
              stroke="var(--accent-secondary)"
              fillOpacity={1}
              fill="url(#colorForecast)"
              strokeWidth={3}
              activeDot={{ r: 6, fill: 'var(--accent-secondary)', stroke: 'var(--bg-primary)', strokeWidth: 3 }}
              connectNulls={false}
              isAnimationActive={true}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default Chart;
