import React, { useState, useEffect, useMemo } from 'react';
import { fetchActuals, fetchForecasts } from '../api/bmrs';
import type { ActualData, ForecastData } from '../api/bmrs';
import Chart from './Chart';
import type { ChartDataPoint } from './Chart';
import styles from '../Dashboard.module.css';
import { differenceInHours, parseISO } from 'date-fns';
import { Calendar, Clock, Loader2 } from 'lucide-react';

const Dashboard: React.FC = () => {
  // Default date to a small range in Jan 2024 to load fast
  const [startDate, setStartDate] = useState('2024-01-01');
  const [endDate, setEndDate] = useState('2024-01-03');
  const [horizon, setHorizon] = useState<number>(4);

  const [actuals, setActuals] = useState<ActualData[]>([]);
  const [forecasts, setForecasts] = useState<ForecastData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      if (!startDate || !endDate) return;
      if (new Date(startDate) > new Date(endDate)) {
        setError("Start date cannot be after end date.");
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const startIso = `${startDate}T00:00:00Z`;
        const endIso = `${endDate}T23:59:59Z`;

        const [actualsData, forecastsData] = await Promise.all([
          fetchActuals(startIso, endIso),
          fetchForecasts(startIso, endIso),
        ]);

        setActuals(actualsData);
        setForecasts(forecastsData);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (err: any) {
        setError(`Failed to fetch data ${err}`);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [startDate, endDate]);

  const chartData = useMemo(() => {
    if (!actuals.length && !forecasts.length) return [];

    // Map actuals by time for easy matching
    const actualMap = new Map<string, number>();
    actuals.forEach(a => {
      // average if duplicate timestamp, or just take first
      if (!actualMap.has(a.startTime)) {
        actualMap.set(a.startTime, a.generation);
      }
    });

    // Group forecasts by target start time
    const forecastMap = new Map<string, ForecastData[]>();
    forecasts.forEach(f => {
      if (!forecastMap.has(f.startTime)) {
        forecastMap.set(f.startTime, []);
      }
      forecastMap.get(f.startTime)!.push(f);
    });

    // We want data points for every unique start time present in either actuals or forecasts
    const uniqueTimes = Array.from(new Set([...actualMap.keys(), ...forecastMap.keys()]));
    uniqueTimes.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

    const data: ChartDataPoint[] = uniqueTimes.map(targetTime => {
      const targetDate = parseISO(targetTime);
      const actualGen = actualMap.get(targetTime) ?? null;
      let targetForecastGen: number | null = null;

      const timeForecasts = forecastMap.get(targetTime) || [];
      
      // Filter forecasts: publishTime <= targetTime - horizon hours
      const validForecasts = timeForecasts.filter(f => {
        const publishDate = parseISO(f.publishTime);
        const hoursDiff = differenceInHours(targetDate, publishDate);
        // Note: For WIND, BMRS might have publish time slightly after creation, 
        // we use mathematical difference: target - publish >= horizon
        return hoursDiff >= horizon;
      });

      if (validForecasts.length > 0) {
        // Find the latest one (max publishTime)
        let latest = validForecasts[0];
        for (let i = 1; i < validForecasts.length; i++) {
          if (new Date(validForecasts[i].publishTime) > new Date(latest.publishTime)) {
            latest = validForecasts[i];
          }
        }
        targetForecastGen = latest.generation;
      }

      return {
        time: targetTime,
        actual: actualGen,
        forecast: targetForecastGen,
      };
    });

    return data;
  }, [actuals, forecasts, horizon]);

  return (
    <div className={styles.dashboardContainer}>
      <header className={styles.header}>
        <h1 className={styles.title}>Wind Power Forecast Monitor</h1>
        <p className={styles.subtitle}>UK National Wind Generation (January 2024)</p>
      </header>

      <div className={styles.controlsPanel}>
        <div className={styles.controlGroup}>
          <span className={styles.label}>Date Range</span>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <div className={styles.dateInputGroup}>
              <Calendar size={18} color="var(--text-secondary)" />
              <input
                type="date"
                className={styles.dateInput}
                value={startDate}
                min="2024-01-01"
                max="2024-01-31"
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className={styles.dateInputGroup}>
              <Calendar size={18} color="var(--text-secondary)" />
              <input
                type="date"
                className={styles.dateInput}
                value={endDate}
                min="2024-01-01"
                max="2024-01-31"
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
          {error && <div style={{ color: '#ff7b72', fontSize: '0.85rem', marginTop: '4px' }}>{error}</div>}
        </div>

        <div className={styles.controlGroup}>
          <span className={styles.label}>Forecast Horizon (Hours ahead)</span>
          <div className={styles.sliderContainer}>
            <Clock size={18} color="var(--text-secondary)" />
            <input
              type="range"
              min="0"
              max="48"
              step="1"
              value={horizon}
              onChange={(e) => setHorizon(Number(e.target.value))}
              className={styles.slider}
            />
            <span className={styles.sliderValue}>{horizon}h</span>
          </div>
        </div>
      </div>

      <div className={styles.chartCard}>
        {loading && (
          <div className={styles.loadingOverlay}>
            <Loader2 className={styles.spinner} color="var(--accent-primary)" />
          </div>
        )}
        
        <div className={styles.legend}>
          <div className={styles.legendItem}>
            <div className={`${styles.legendDot} ${styles.actual}`} />
            <span>Actual Generation</span>
          </div>
          <div className={styles.legendItem}>
            <div className={`${styles.legendDot} ${styles.forecast}`} />
            <span>Forecasted Generation</span>
          </div>
        </div>

        <Chart data={chartData} />
      </div>
    </div>
  );
};

export default Dashboard;
