import { useState, useEffect } from "react";
import { tokenApi, barberApi } from "../api/services";
import { Barber } from "../types/barber";
import { Token } from "../types/token";

interface QueueData {
  tokenNumber: number;
  tokenId: number;
  position: number;
  estimatedWait: number;
  barberName: string;
  totalInQueue: number;
  averageWait: number;
  availableBarbers: number;
  connectionStatus: "connected" | "disconnected" | "connecting";
  lastUpdated: string;
}

export const useRealtimeQueue = (barberId: number, userId?: string) => {
  const [queueData, setQueueData] = useState<QueueData>({
    tokenNumber: 0,
    position: 0,
    estimatedWait: 0,
    barberName: "Loading...",
    totalInQueue: 0,
    averageWait: 0,
    availableBarbers: 0,
    connectionStatus: "disconnected",
    lastUpdated: new Date().toLocaleTimeString(),
  });
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [notifications, setNotifications] = useState<string[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  const fetchQueueStatus = async () => {
    // Guard against invalid userId or barberId
    if (!userId || isNaN(parseInt(userId)) || parseInt(userId) <= 0 || !barberId || barberId <= 0) {
      setIsConnected(false);
      setQueueData(prev => ({ ...prev, connectionStatus: "disconnected" }));
      return;
    }

    try {
      const res = await tokenApi.getCustomerTokenStatus(parseInt(userId), barberId);
      const data: Token = res.data;
      
      setQueueData(prev => ({
        ...prev,
        tokenId: data.id,
        tokenNumber: data.tokenNumber,
        position: data.tokenNumber, 
        estimatedWait: data.tokenNumber * 20, 
        barberName: data.barberProfile.user.name,
        connectionStatus: "connected",
        lastUpdated: new Date().toLocaleTimeString(),
      }));
      setIsConnected(true);
    } catch (err: any) {
      // If it's a 404, it just means no active token, not a connection error
      if (err.response?.status === 404) {
        setQueueData(prev => ({ 
          ...prev, 
          tokenId: 0,
          tokenNumber: 0, 
          barberName: "No active token",
          connectionStatus: "connected",
          lastUpdated: new Date().toLocaleTimeString(),
        }));
        setIsConnected(true);
      } else if (err.response?.status === 401 || err.response?.status === 403) {
        console.error("Authentication failed. Please log in again.");
        setIsConnected(false);
        setQueueData(prev => ({ ...prev, connectionStatus: "disconnected" }));
      } else {
        setIsConnected(false);
        setQueueData(prev => ({ ...prev, connectionStatus: "disconnected" }));
      }
    }
  };

  const fetchBarbers = async () => {
    try {
      const res = await barberApi.getAllBarbers();
      const data = res.data;
      
      // Map BarberProfile to the Barber interface
      const mappedBarbers = data.map((b: any) => ({
        ...b,
        name: b.name ?? "Unknown Barber",
        queueLength: 0, // This would normally come from a queue service
        status: "available", // Mock status
      }));
      setBarbers(mappedBarbers);
    } catch (err) {
      console.error("Failed to fetch barbers", err);
    }
  };

  useEffect(() => {
    // Reset queue data when barberId or userId changes to avoid showing stale data
    setQueueData(prev => ({ 
      ...prev, 
      connectionStatus: "connecting",
      tokenNumber: 0,
      position: 0,
      estimatedWait: 0,
      barberName: "Loading...",
    }));
    setIsConnected(false);

    fetchQueueStatus();
    fetchBarbers();
    const interval = setInterval(() => {
      fetchQueueStatus();
      fetchBarbers();
    }, 30000);
    return () => clearInterval(interval);
  }, [userId, barberId]);

  const clearNotifications = () => setNotifications([]);
  const reconnect = () => {
    fetchQueueStatus();
    fetchBarbers();
  };

  return {
    queueData,
    barbers,
    notifications,
    isConnected,
    reconnect,
    clearNotifications,
  };
};
