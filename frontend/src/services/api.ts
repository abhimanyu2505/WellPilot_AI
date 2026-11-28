import axios, { AxiosInstance, AxiosError } from 'axios';
import {
  SensorReading,
  ChokeOptimizationResult,
  SystemHealthResponseData,
  APIResponseWrapper,
  BatchPredictionResponseData,
  TelemetrySummaryData
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling & retries
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as any;

    if (config && !config._retryCount) {
      config._retryCount = 0;
    }

    // Automatic 1-time retry for network/timeout errors
    if (config && config._retryCount < 1 && (error.code === 'ECONNABORTED' || !error.response)) {
      config._retryCount += 1;
      return apiClient(config);
    }

    return Promise.reject(error);
  }
);

export const apiService = {
  /**
   * GET /health - Queries system readiness and model loading status
   */
  getHealth: async (): Promise<SystemHealthResponseData> => {
    const res = await apiClient.get<APIResponseWrapper<SystemHealthResponseData>>('/health');
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || 'System health check failed');
    }
    return res.data.data;
  },

  /**
   * POST /predict - Real-time choke optimization prediction
   */
  predictChoke: async (reading: SensorReading): Promise<ChokeOptimizationResult> => {
    const res = await apiClient.post<APIResponseWrapper<ChokeOptimizationResult>>('/predict', reading);
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || 'Choke optimization prediction failed');
    }
    return res.data.data;
  },

  /**
   * POST /predict/batch - Batch time-series choke optimization
   */
  predictBatch: async (readings: SensorReading[]): Promise<BatchPredictionResponseData> => {
    const res = await apiClient.post<APIResponseWrapper<BatchPredictionResponseData>>('/predict/batch', {
      readings,
    });
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || 'Batch choke optimization failed');
    }
    return res.data.data;
  },

  /**
   * POST /telemetry/summary - Telemetry operational summary
   */
  getTelemetrySummary: async (readings: SensorReading[]): Promise<TelemetrySummaryData> => {
    const res = await apiClient.post<APIResponseWrapper<TelemetrySummaryData>>('/telemetry/summary', {
      readings,
    });
    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || 'Telemetry summary computation failed');
    }
    return res.data.data;
  },
};
