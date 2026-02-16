// hooks/useSocket.ts - Fixed version to prevent infinite reconnections
import { useEffect, useRef, useState, useCallback } from "react";
import io, { Socket } from "socket.io-client";

interface Message {
  id: string;
  consultation_id: string;
  sender_id: string;
  sender_type: "client" | "designer";
  message: string;
  created_at: string;
  sender_name?: string;
}

interface UseSocketReturn {
  socket: Socket | null;
  isConnected: boolean;
  sendMessage: (messageData: any, callback?: (response: any) => void) => void;
  joinConsultation: (data: { consultationId: string; userId: string }) => void;
  leaveConsultation: (data: { consultationId: string; userId: string }) => void;
  startTyping: (consultationId: string, userName: string) => void;
  stopTyping: (consultationId: string) => void;
}

export const useSocket = (
  onNewMessage?: (message: Message) => void,
  onMessageSent?: (message: any) => void,
  onMessageError?: (error: any) => void,
  onUserTyping?: (data: any) => void,
  onUserStoppedTyping?: (data: any) => void,
  onNewNotification?: (notif: any) => void,
  currentUserId?: string
): UseSocketReturn => {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  // Store callbacks in refs to avoid dependency issues
  const callbacksRef = useRef({
    onNewMessage,
    onMessageSent,
    onMessageError,
    onUserTyping,
    onUserStoppedTyping,
    onNewNotification,
  });

  // Update callback refs whenever they change
  useEffect(() => {
    callbacksRef.current = {
      onNewMessage,
      onMessageSent,
      onMessageError,
      onUserTyping,
      onUserStoppedTyping,
      onNewNotification,
    };
  });

  // Main socket connection effect - now with empty dependency array
  useEffect(() => {
    const socketUrl = import.meta.env.VITE_SOCKET_URL;
    

    // Prevent multiple connections
    if (socketRef.current) {
      
      socketRef.current.disconnect();
    }

    socketRef.current = io(socketUrl, {
      transports: ['polling', 'websocket'],
      autoConnect: true,
      forceNew: true,
      timeout: 20000,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      upgrade: true,
      auth: { userId: currentUserId },
      extraHeaders: {
        "Access-Control-Allow-Origin": "https://marahib-website-nine.vercel.app",
        "Access-Control-Allow-Credentials": "true"
      }
    });

    const socket = socketRef.current;

    // Attach events using callbacksRef
    socket.on('new-message', (message) => callbacksRef.current.onNewMessage?.(message));
    socket.on('message-sent', (data) => callbacksRef.current.onMessageSent?.(data));
    socket.on('message-error', (error) => callbacksRef.current.onMessageError?.(error));
    socket.on('user-typing', (data) => callbacksRef.current.onUserTyping?.(data));
    socket.on('user-stopped-typing', (data) => callbacksRef.current.onUserStoppedTyping?.(data));
    socket.on('new-notification', (notif) => callbacksRef.current.onNewNotification?.(notif));

    // Connection events
    socket.on('connect', () => {
      
      setIsConnected(true);
      if (currentUserId) {
        socket.emit('join-user', { userId: currentUserId });
        
      }
    });

    socket.on("disconnect", (reason) => {
      
      setIsConnected(false);
    });

    socket.on("connect_error", (error) => {
      console.error("❌ [Socket] Connection error:", error);
      setIsConnected(false);
    });

    // Message events using refs to access current callbacks
    socket.on("new-message", (message: Message) => {
      callbacksRef.current.onNewMessage?.(message);
    });

    socket.on("message-sent", (data: any) => {
      callbacksRef.current.onMessageSent?.(data);
    });

    socket.on("message-error", (error: any) => {
      callbacksRef.current.onMessageError?.(error);
    });

    socket.on("user-typing", (data: any) => {
      callbacksRef.current.onUserTyping?.(data);
    });

    socket.on("user-stopped-typing", (data: any) => {
      callbacksRef.current.onUserStoppedTyping?.(data);
    });

    socket.on("new-notification", (notif: any) => {
      callbacksRef.current.onNewNotification?.(notif);
    });

    // Room events
    socket.on("joined-consultation", (data: any) => {
      
    });

    socket.on("left-consultation", (data: any) => {
      
    });

    socket.on("reconnect", (attemptNumber) => {
      
      setIsConnected(true);
    });

    // Cleanup function
    return () => {
      
      if (socketRef.current) {
        socketRef.current.removeAllListeners();
        socketRef.current.disconnect();
        socketRef.current = null;

      }
      setIsConnected(false);

      socket.off('new-message');
      socket.off('message-sent');
      socket.off('message-error');
      socket.off('user-typing');
      socket.off('user-stopped-typing');
      socket.off('new-notification');

      if (currentUserId) {
        socket.emit("leave-user", { userId: currentUserId });  // Leave on disconnect
      }
    };
  }, [currentUserId]);

  const sendMessage = useCallback((messageData: any, callback?: (response: any) => void) => {
    if (socketRef.current && isConnected) {
      

      if (callback) {
        socketRef.current.emit("send-message", messageData, callback);
      } else {
        socketRef.current.emit("send-message", messageData);
      }
    } else {
      console.error("❌ [Socket] Not connected, cannot send message");
      const error = { error: "Not connected to server" };
      callbacksRef.current.onMessageError?.(error);
      callback?.(error);
    }
  }, [isConnected]);

  const joinConsultation = useCallback((data: { consultationId: string; userId: string }) => {
    if (socketRef.current && isConnected) {
      
      socketRef.current.emit("join-consultation", data);
    } else {
      console.error("❌ [Socket] Not connected, cannot join consultation");
    }
  }, [isConnected]);

  const leaveConsultation = useCallback((data: { consultationId: string; userId: string }) => {
    if (socketRef.current && isConnected) {
      
      socketRef.current.emit("leave-consultation", data);
    } else {
      console.error("❌ [Socket] Not connected, cannot leave consultation");
    }
  }, [isConnected]);

  const startTyping = useCallback((consultationId: string, userName: string) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit("typing-start", {
        consultation_id: consultationId,
        user_name: userName,
      });
    }
  }, [isConnected]);

  const stopTyping = useCallback((consultationId: string) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit("typing-stop", {
        consultation_id: consultationId,
      });
    }
  }, [isConnected]);

  return {
    socket: socketRef.current,
    isConnected,
    sendMessage,
    joinConsultation,
    leaveConsultation,
    startTyping,
    stopTyping,
  };
};