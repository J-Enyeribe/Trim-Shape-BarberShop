import { useState, useEffect } from "react";
import { tokenApi } from "../api/services";
import { BarberQueueItem } from "../types/token";

interface BarberQueueState {
  queue: BarberQueueItem[];
  connectionStatus: "connected" | "connecting" | "disconnected";
  lastUpdated: string;
}

export const useBarberQueue = (barberId: number) => {
  const [state, setState] = useState<BarberQueueState>({
    queue: [],
    connectionStatus: "disconnected",
    lastUpdated: new Date().toLocaleTimeString(),
  });
  const [notifications, setNotifications] = useState<string[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  const fetchQueue = async () => {
    if (!barberId || barberId <= 0) {
      setState(prev => ({ ...prev, connectionStatus: "disconnected" }));
      setIsConnected(false);
      return;
    }

    try {
      const res = await tokenApi.getQueueForBarber(barberId);
      const data = res.data;

      setState(prev => ({
        ...prev,
        queue: data,
        connectionStatus: "connected",
        lastUpdated: new Date().toLocaleTimeString(),
      }));
      setIsConnected(true);
    } catch (err) {
      console.error("Failed to fetch barber queue", err);
      setIsConnected(false);
      setState(prev => ({ ...prev, connectionStatus: "disconnected" }));
    }
  };

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(fetchQueue, 30000);
    return () => clearInterval(interval);
  }, [barberId]);

  const callNextCustomer = async () => {
    try {
      await tokenApi.callNextCustomer(barberId);
      setNotifications(prev => [...prev, "Next customer called successfully!"]);
      await fetchQueue();
    } catch (err) {
      setNotifications(prev => [...prev, "Failed to call next customer."]);
      throw err;
    }
  };

  const cancelToken = async (tokenId: number) => {
    try {
      await tokenApi.cancelToken(tokenId);
      setNotifications(prev => [...prev, "Token cancelled successfully."]);
      await fetchQueue();
    } catch (err) {
      setNotifications(prev => [...prev, "Failed to cancel token."]);
      throw err;
    }
  };

  const reconnect = async () => {
    setState(prev => ({ ...prev, connectionStatus: "connecting" }));
    try {
      await fetchQueue();
    } catch (err) {
      setState(prev => ({ ...prev, connectionStatus: "disconnected" }));
    }
  };

  const clearNotifications = () => setNotifications([]);

  return {
    queue: state.queue,
    connectionStatus: state.connectionStatus,
    lastUpdated: state.lastUpdated,
    isConnected,
    notifications,
    callNextCustomer,
    cancelToken,
    reconnect,
    clearNotifications,
  };
};
