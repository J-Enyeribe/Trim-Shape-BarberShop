import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useRealtimeQueue } from './use-realtime-queue';
import { tokenApi, barberApi } from '../api/services';
import axios from 'axios';

vi.mock('axios');
vi.mock('../api/services', () => ({
  tokenApi: {
    getCustomerTokenStatus: vi.fn(),
    cancelToken: vi.fn(),
  },
  barberApi: {
    getAllBarbers: vi.fn(),
  },
}));

const mockedTokenApi = tokenApi as any;
const mockedBarberApi = barberApi as any;

describe('useRealtimeQueue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    mockedBarberApi.getAllBarbers.mockResolvedValue({ data: [] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should not call tokenApi when userId is undefined', async () => {
    const { result } = renderHook(() => useRealtimeQueue(1, undefined));

    expect(mockedTokenApi.getCustomerTokenStatus).not.toHaveBeenCalled();
    expect(result.current.isConnected).toBe(false);
    expect(result.current.queueData.connectionStatus).toBe('disconnected');
  });

  it('should not call tokenApi when userId is "0"', async () => {
    const { result } = renderHook(() => useRealtimeQueue(1, '0'));

    expect(mockedTokenApi.getCustomerTokenStatus).not.toHaveBeenCalled();
    expect(result.current.isConnected).toBe(false);
    expect(result.current.queueData.connectionStatus).toBe('disconnected');
  });

  it('should call tokenApi when userId is valid', async () => {
    const mockResponse = {
      data: {
        tokenNumber: 5,
        barberProfile: {
          user: { name: 'John Doe' },
        },
      },
    };
    mockedTokenApi.getCustomerTokenStatus.mockResolvedValue(mockResponse);
    mockedBarberApi.getAllBarbers.mockResolvedValue({ data: [] });

    const { result } = renderHook(() => useRealtimeQueue(1, '123'));

    // Wait for useEffect to trigger
    await act(async () => {});

    expect(mockedTokenApi.getCustomerTokenStatus).toHaveBeenCalledWith(123, 1);
    expect(result.current.isConnected).toBe(true);
    expect(result.current.queueData.tokenNumber).toBe(5);
  });

  it('should handle 404 response as "no active token"', async () => {
    const mockError = {
      response: { status: 404 },
    };
    mockedTokenApi.getCustomerTokenStatus.mockRejectedValue(mockError);
    mockedBarberApi.getAllBarbers.mockResolvedValue({ data: [] });

    const { result } = renderHook(() => useRealtimeQueue(1, '123'));

    await act(async () => {});

    expect(result.current.isConnected).toBe(true);
    expect(result.current.queueData.barberName).toBe('No active token');
    expect(result.current.queueData.tokenNumber).toBe(0);
  });

  it('should handle 401 response as disconnected', async () => {
    const mockError = {
      response: { status: 401 },
    };
    mockedTokenApi.getCustomerTokenStatus.mockRejectedValue(mockError);
    mockedBarberApi.getAllBarbers.mockResolvedValue({ data: [] });

    const { result } = renderHook(() => useRealtimeQueue(1, '123'));

    await act(async () => {});

    expect(result.current.isConnected).toBe(false);
    expect(result.current.queueData.connectionStatus).toBe('disconnected');
  });

  it('should handle 403 response as disconnected', async () => {
    const mockError = {
      response: { status: 403 },
    };
    mockedTokenApi.getCustomerTokenStatus.mockRejectedValue(mockError);
    mockedBarberApi.getAllBarbers.mockResolvedValue({ data: [] });

    const { result } = renderHook(() => useRealtimeQueue(1, '123'));

    await act(async () => {});

    expect(result.current.isConnected).toBe(false);
    expect(result.current.queueData.connectionStatus).toBe('disconnected');
  });

  it('should correctly set tokenId from API response', async () => {
    const mockResponse = {
      data: {
        id: 999,
        tokenNumber: 5,
        barberProfile: {
          user: { name: 'John Doe' },
        },
      },
    };
    mockedTokenApi.getCustomerTokenStatus.mockResolvedValue(mockResponse);
    mockedBarberApi.getAllBarbers.mockResolvedValue({ data: [] });

    const { result } = renderHook(() => useRealtimeQueue(1, '123'));

    await act(async () => {});

    expect(result.current.queueData.tokenId).toBe(999);
  });

  it('should refresh queue status when reconnect is called', async () => {
    const mockResponse1 = {
      data: {
        id: 1,
        tokenNumber: 5,
        barberProfile: { user: { name: 'John Doe' } },
      },
    };
    const mockResponse2 = {
      response: { status: 404 },
    };

    mockedTokenApi.getCustomerTokenStatus
      .mockResolvedValueOnce(mockResponse1)
      .mockRejectedValueOnce(mockResponse2);
    mockedBarberApi.getAllBarbers.mockResolvedValue({ data: [] });

    const { result } = renderHook(() => useRealtimeQueue(1, '123'));

    await act(async () => {});
    expect(result.current.queueData.tokenNumber).toBe(5);

    await act(async () => {
      result.current.reconnect();
    });

    expect(result.current.queueData.tokenNumber).toBe(0);
    expect(result.current.queueData.barberName).toBe('No active token');
  });
});
