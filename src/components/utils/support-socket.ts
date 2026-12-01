import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/auth-store';

function getSocketBaseUrl(): string {
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
  try {
    const parsed = new URL(apiUrl);
    return parsed.origin;
  } catch {
    return apiUrl.replace(/\/api\/v1\/?$/, '');
  }
}

export function useSupportSocket(conversationId?: string | null) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isAdminOnline, setIsAdminOnline] = useState(false);

  useEffect(() => {
    if (!accessToken) return;

    const socket = io(getSocketBaseUrl(), {
      auth: { token: accessToken },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1500,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      if (conversationId) {
        socket.emit('join_conversation', conversationId);
      }
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      setIsAdminOnline(false);
    });

    socket.on('admin_presence', (payload: { isOnline: boolean }) => {
      setIsAdminOnline(Boolean(payload?.isOnline));
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setIsConnected(false);
      setIsAdminOnline(false);
    };
  }, [accessToken]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !conversationId) return;
    if (socket.connected) {
      socket.emit('join_conversation', conversationId);
    }
    return () => {
      if (socket.connected) {
        socket.emit('leave_conversation', conversationId);
      }
    };
  }, [conversationId]);

  return {
    socket: socketRef.current,
    isConnected,
    isAdminOnline,
  };
}
