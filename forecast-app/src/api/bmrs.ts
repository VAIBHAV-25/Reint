import axios from 'axios';

// BMRS API Documentation: 
// Actuals (FUELHH): https://bmrs.elexon.co.uk/api-documentation/endpoint/datasets/FUELHH/stream
// Forecasts (WINDFOR): https://bmrs.elexon.co.uk/api-documentation/endpoint/datasets/WINDFOR/stream

const BASE_URL = 'https://data.elexon.co.uk/bmrs/api/v1/datasets';

export interface ActualData {
  dataset: string;
  startTime: string;
  settlementDate: string;
  settlementPeriod: number;
  fuelType: string;
  generation: number;
}

export interface ForecastData {
  dataset: string;
  publishTime: string;
  startTime: string;
  settlementDate: string;
  settlementPeriod: number;
  generation: number;
}

// Helper to fetch actual generation data
export const fetchActuals = async (
  startTimeFrom: string,
  startTimeTo: string
): Promise<ActualData[]> => {
  try {
    const response = await axios.get(`${BASE_URL}/FUELHH/stream`, {
      params: {
        startTimeFrom,
        startTimeTo,
      },
    });
    // Filter by fuelType === 'WIND'
    const data = response.data || [];
    return data.filter((item: ActualData) => item.fuelType === 'WIND');
  } catch (error) {
    console.error('Error fetching FUELHH actuals:', error);
    return [];
  }
};

// Helper to fetch forecasted generation data
export const fetchForecasts = async (
  startTimeFrom: string,
  startTimeTo: string
): Promise<ForecastData[]> => {
  try {
    const response = await axios.get(`${BASE_URL}/WINDFOR/stream`, {
      params: {
        startTimeFrom,
        startTimeTo,
      },
    });
    return response.data || [];
  } catch (error) {
    console.error('Error fetching WINDFOR forecasts:', error);
    return [];
  }
};
