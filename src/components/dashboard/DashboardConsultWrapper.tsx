"use client"
import { useSocket } from "@/hooks/useSocket";
import { createClient } from "@supabase/supabase-js";
import { Clock, DollarSign, MessageCircle, Send, User } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const supabase = createClient(supabaseUrl, supabaseAnonKey);


interface Consultation {
  id: string;
  client_name: string;
  client_email: string;
  client_phone: string | null;
  status: string;
  preferred_date: string;
  preferred_time: string;
  project_type: string;
  budget: string;
  timeline: string;
  message: string;
  created_at: string;
  designer_name?: string;
  designer_id?: string;
  designer_user_id?: string; // Designer’s auth.users.id
  last_message_at?: string;
  unread_count?: number;
}

interface Message {
  id: string;
  consultation_id: string;
  sender_id: string;
  sender_type: "client" | "designer";
  message: string;
  created_at: string;
  sender_name?: string;
}

export default function DashboardConsultWrapper() {
  const navigate = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [selectedConsultation, setSelectedConsultation] =
    useState<Consultation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const [consultationsLoading, setConsultationsLoading] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const mySenderType = 'client';
  const [globalUnreadCount, setGlobalUnreadCount] = useState(0);
  const [lastMessageRefresh, setLastMessageRefresh] = useState(0);
  const [messagesFetching, setMessagesFetching] = useState(false);

  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const joinedConsultationRef = useRef<string | null>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  // scroll an element into view (smooth or instant)
  const scrollIntoView = (el: HTMLElement, smooth = true) =>
    el.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant', block: 'center' });

  const handleKeyPress = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && newMessage.trim() && !sendingMessage) {
      handleSendMessage();
    }
  }, [newMessage, sendingMessage]);

  const handleNewMessage = useCallback((message: Message) => {
    
    if (!selectedConsultation || message.consultation_id !== selectedConsultation.id) {
      
      return;
    }
    const messageWithName = {
      ...message,
      sender_name: message.sender_type === 'designer' ? selectedConsultation.designer_name || 'Designer' : selectedConsultation.client_name || 'Client',
    };
    setMessages(prev => {
      if (prev.find(msg => msg.id === message.id)) return prev;
      const tempIndex = prev.findIndex(msg => msg.id.startsWith('temp-') && msg.message === message.message);
      if (tempIndex !== -1) {
        const updated = [...prev];
        updated[tempIndex] = messageWithName;
        return updated.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      }
      return [...prev, messageWithName].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    });
    scrollToBottom();
  }, [selectedConsultation, scrollToBottom]);

  const handleMessageSent = useCallback((data: any) => {
    
    setSendingMessage(false);
  }, []);

  const handleMessageError = useCallback((error: any) => {
    console.error(' [Customer] Message error:', error);
    setSendingMessage(false);
  }, []);

  const handleUserTyping = useCallback((data: any) => {
    
    setTypingUsers(prev => [...new Set([...prev, data.user_name])]);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setTypingUsers(prev => prev.filter(name => name !== data.user_name));
    }, 5000);
  }, []);

  const handleUserStoppedTyping = useCallback((data: any) => {
    
    setTypingUsers(prev => prev.filter(name => name !== data.user_name));
  }, []);

  const handleNewNotification = useCallback((notif: any) => {
    
    if (notif.type === 'new_message' && notif.user_id === currentUser?.id) {
      setGlobalUnreadCount(prev => prev + 1);
      setLastMessageRefresh(Date.now());
    }
  }, [currentUser?.id]);

  // Socket.IO setup
  // CustomerConsultationsPage.tsx - Updated onNewMessage handler
  const {
    socket,
    isConnected,
    sendMessage,
    joinConsultation,
    leaveConsultation,
    startTyping,
    stopTyping,
  } = useSocket(
    handleNewMessage,
    handleMessageSent,
    handleMessageError,
    handleUserTyping,
    handleUserStoppedTyping,
    handleNewNotification,
    currentUser?.id
  );
  const searchParams = useSearchParams();

  useEffect(() => {
    
    const consultationId = searchParams.get('consultation_id');
    const messageId = searchParams.get('message_id');

    if (!consultationId || !consultations.length) return;

    const target = consultations.find((c) => c.id === consultationId);
    if (!target) return;

    // 1.  select the chat
    if (selectedConsultation?.id !== target.id) {
      handleConsultationSelect(target);
    }

    // 2.  after messages are rendered → scroll to the requested one
    if (messageId) {
      const scrollOnce = () => {
        const msgEl = document.querySelector(`[data-msg-id="${messageId}"]`);
        if (msgEl) {
          scrollIntoView(msgEl);
          return true; // done
        }
        return false; // still waiting for render
      };

      // fast check (messages already here)
      if (!scrollOnce()) {
        // wait for react render, then try again
        const id = setInterval(() => {
          if (scrollOnce()) clearInterval(id);
        }, 50);
        // safety cap
        setTimeout(() => clearInterval(id), 2000);
      }
    }

    // optional: remove the query params from address bar after use
    navigate.push(location.pathname);
  }, [searchParams, consultations, selectedConsultation]);

  // Consultation join logic
  useEffect(() => {
    if (!currentUser?.id || !isConnected || !socket) {
      console.warn(` [Client] Cannot join: user=${currentUser?.id}, connected=${isConnected}, socket=${!!socket}`);
      return;
    }
    if (selectedConsultation) {
      const key = `${selectedConsultation.id}-${currentUser.id}`;
      if (joinedConsultationRef.current !== key) {
        joinConsultation({ consultationId: selectedConsultation.id, userId: currentUser.id });
        joinedConsultationRef.current = key;
      }
    } else if (joinedConsultationRef.current) {
      const [prevId] = joinedConsultationRef.current.split('-');
      
      leaveConsultation({ consultationId: prevId, userId: currentUser.id });
      joinedConsultationRef.current = null;
    }
    return () => {
      if (joinedConsultationRef.current) {
        const [prevId] = joinedConsultationRef.current.split('-');
        
        leaveConsultation({ consultationId: prevId, userId: currentUser.id });
        joinedConsultationRef.current = null;
      }
    };
  }, [selectedConsultation, isConnected, currentUser?.id, socket, joinConsultation, leaveConsultation]);

  // Re-join on reconnect
  useEffect(() => {
    if (isConnected && selectedConsultation && currentUser?.id && socket && joinedConsultationRef.current !== `${selectedConsultation.id}-${currentUser.id}`) {
      joinConsultation({ consultationId: selectedConsultation.id, userId: currentUser.id });
      joinedConsultationRef.current = `${selectedConsultation.id}-${currentUser.id}`;
    }
  }, [isConnected, socket, selectedConsultation, currentUser?.id, joinConsultation]);

  // Re-join on reconnect
  useEffect(() => {
    if (isConnected && selectedConsultation && currentUser?.id && socket && joinedConsultationRef.current !== `${selectedConsultation.id}-${currentUser.id}`) {
      
      joinConsultation({ consultationId: selectedConsultation.id, userId: currentUser.id });
      joinedConsultationRef.current = `${selectedConsultation.id}-${currentUser.id}`;
    }
  }, [isConnected, socket]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Join/leave consultation rooms when selection changes
  useEffect(() => {
    if (!currentUser?.id || !isConnected || !socket) {
      console.warn(` [Client] Cannot join: missing user=${currentUser?.id}, connected=${isConnected}, socket=${!!socket}`);
      return;
    }

    if (selectedConsultation) {
      const consultationKey = `${selectedConsultation.id}-${currentUser.id}`;
      if (joinedConsultationRef.current !== consultationKey) {
        joinConsultation({ consultationId: selectedConsultation.id, userId: currentUser.id });
        joinedConsultationRef.current = consultationKey;

        // Leave previous consultation if any
        if (joinedConsultationRef.current && joinedConsultationRef.current !== consultationKey) {
          const [prevId] = joinedConsultationRef.current.split('-');
          
          leaveConsultation({ consultationId: prevId, userId: currentUser.id });
        }
      }
    } else if (joinedConsultationRef.current) {
      const [prevId] = joinedConsultationRef.current.split('-');
      
      leaveConsultation({ consultationId: prevId, userId: currentUser.id });
      joinedConsultationRef.current = null;
    }

    // Cleanup on unmount
    return () => {
      if (joinedConsultationRef.current) {
        const [prevId] = joinedConsultationRef.current.split('-');
        
        leaveConsultation({ consultationId: prevId, userId: currentUser.id });
        joinedConsultationRef.current = null;
      }
    };
  }, [selectedConsultation, isConnected, currentUser?.id, socket]);

  // Separate effect for re-join on reconnect (if selection active)
  useEffect(() => {
    if (isConnected && selectedConsultation && currentUser?.id) {
      const consultationKey = `${selectedConsultation.id}-${currentUser.id}`;
      if (joinedConsultationRef.current !== consultationKey) {
        joinConsultation({ consultationId: selectedConsultation.id, userId: currentUser.id });
        joinedConsultationRef.current = consultationKey;
      }
    }
  }, [isConnected, socket]);

  // Check authentication
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("access_token");

      if (!token) {
        navigate.push("/signin", {
          state: { message: "Please sign in to access your consultations." },
        });
        return;
      }

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/me`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (response.ok) {
          const userData = await response.json();
          setCurrentUser(userData.user);
        } else {
          localStorage.removeItem("access_token");
          navigate.push("/signin", {
            state: { message: "Session expired. Please sign in again." },
          });
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
        localStorage.removeItem("access_token");
        navigate.push("/signin", {
          state: { message: "An error occurred. Please sign in again." },
        });
      }
    };

    checkAuth();
  }, [navigate]);

  // Fetch consultations for the current user
  const fetchConsultations = useCallback(async () => {
    if (!currentUser?.id) return;

    try {
      setConsultationsLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/consultations?userId=${currentUser.id}`
      );
      const result = await response.json();

      if (result.result === "success") {
        const consultationsWithUserId = await Promise.all(
          result.data.map(async (consultation: Consultation) => {
            if (consultation.designer_id) {
              

              const designerResponse = await fetch(
                `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/designer_profiles?id=${consultation.designer_id}`
              );
              const designerData = await designerResponse.json();

              

              // FIX: Access the nested data object
              const designerUserId = designerData.data?.user_id;
              

              return {
                ...consultation,
                designer_user_id: designerUserId, // This should now work
              };
            }
            return consultation;
          })
        );

        setConsultations(consultationsWithUserId);
        if (consultationsWithUserId.length > 0 && !selectedConsultation) {
          setSelectedConsultation(consultationsWithUserId[0]);
        }
      }
    } catch (error) {
      console.error("Error fetching consultations:", error);
    } finally {
      setConsultationsLoading(false);
    }
  }, [currentUser, selectedConsultation]);

  // Fetch messages for selected consultation
  const fetchMessages = useCallback(async (forceRefresh = false) => {
    if (!selectedConsultation) {
      setMessages([]);
      return;
    }

    // Prevent multiple simultaneous fetches unless forced
    if (messagesFetching && !forceRefresh) {
      
      return;
    }

    try {
      setMessagesFetching(true);
      

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/consultations/${selectedConsultation.id}/messages`
      );

      

      if (response.ok) {
        const data = await response.json();
        const fetchedMessages = data.messages || [];
        

        // Create initial message from consultation.message
        const initialMessage: Message = {
          id: "initial",
          consultation_id: selectedConsultation.id,
          sender_id: selectedConsultation.client_email,
          sender_type: "client",
          message: selectedConsultation.message,
          created_at: selectedConsultation.created_at,
          sender_name: selectedConsultation.client_name,
        };

        // Add sender names to real messages
        const messagesWithNames = fetchedMessages.map((msg: any) => ({
          id: msg.id,
          consultation_id: msg.consultation_id,
          sender_id: msg.sender_id,
          sender_type: msg.sender_type as "client" | "designer",
          message: msg.message,
          created_at: msg.created_at,
          sender_name:
            msg.sender_type === "client"
              ? selectedConsultation.client_name
              : selectedConsultation.designer_name || "Designer",
        }));

        // Combine initial message with real messages, sorted by date
        const allMessages = [initialMessage, ...messagesWithNames].sort(
          (a, b) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );

        
        setMessages(allMessages);
      } else {
        console.error(" [Customer] Failed to fetch messages:", response.status);
        const errorData = await response.text();
        console.error("Error details:", errorData);

        // If API fails, still show the initial message
        const initialMessage: Message = {
          id: "initial",
          consultation_id: selectedConsultation.id,
          sender_id: selectedConsultation.client_email,
          sender_type: "client",
          message: selectedConsultation.message,
          created_at: selectedConsultation.created_at,
          sender_name: selectedConsultation.client_name,
        };
        setMessages([initialMessage]);
      }
    } catch (error) {
      console.error("[Customer] Error fetching messages:", error);
      // If there's an error, still show the initial message
      const initialMessage: Message = {
        id: "initial",
        consultation_id: selectedConsultation.id,
        sender_id: selectedConsultation.client_email,
        sender_type: "client",
        message: selectedConsultation.message,
        created_at: selectedConsultation.created_at,
        sender_name: selectedConsultation.client_name,
      };
      setMessages([initialMessage]);
    } finally {
      setMessagesFetching(false);
    }
  }, [selectedConsultation]);

  // Debug: Log messages when they change
  useEffect(() => {
    
  }, [messages]);

  // Fetch consultations when component mounts
  useEffect(() => {
    if (currentUser) {
      fetchConsultations();
    }
  }, [currentUser, fetchConsultations]);

  // Fetch messages when consultation changes
  useEffect(() => {
    fetchMessages(true); // Force refresh when consultation changes
  }, [selectedConsultation?.id]);

  useEffect(() => {
    if (lastMessageRefresh > 0 && selectedConsultation) {
      
      fetchMessages(true);
    }
  }, [lastMessageRefresh, selectedConsultation?.id]);

  // Fetch unread notifications
  useEffect(() => {
    const fetchUnreadNotifications = async () => {
      if (!currentUser?.id) return;
      const { data } = await supabase
        .from('notifications')
        .select('id')
        .eq('user_id', currentUser.id)
        .eq('is_read', false);
      setGlobalUnreadCount(data?.length || 0);
    };
    fetchUnreadNotifications();
  }, [currentUser]);


  // Fixed handleSendMessage function for CustomerConsultationsPage.tsx
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConsultation || !currentUser) {
      console.warn('Send message aborted: missing data');
      return;
    }

    // Validate that we have the designer_user_id
    if (!selectedConsultation.designer_user_id) {
      console.error('No designer_user_id found for consultation:', selectedConsultation.id);
      return;
    }

    const tempMessageId = `temp-${Date.now()}`;
    const optimisticMessage: Message = {
      id: tempMessageId,
      consultation_id: selectedConsultation.id,
      sender_id: currentUser.id,
      sender_type: mySenderType,
      message: newMessage,
      created_at: new Date().toISOString(),
      sender_name: currentUser.user_metadata?.first_name || 'Client',
    };

    // Add optimistic message to UI
    setMessages(prev => [...prev, optimisticMessage]);
    const messageToSend = newMessage;
    setNewMessage('');
    setSendingMessage(true);

    const payload = {
      consultation_id: selectedConsultation.id,
      sender_id: currentUser.id,
      sender_type: mySenderType,
      message: messageToSend,
      sender_name: currentUser.user_metadata?.first_name || 'Client',
      recipient_id: selectedConsultation.designer_user_id, // This should now have a value
    };

    sendMessage(payload, async (response) => {
      if (response?.error) {
        console.error(' [Customer] Socket send-message failed:', response.error);
        // Try fallback POST to API
        try {
          
          const apiResponse = await fetch(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/consultations/${selectedConsultation.id}/messages`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${localStorage.getItem('access_token')}`,
              },
              body: JSON.stringify({
                message: messageToSend,
                sender_id: currentUser.id,
                sender_type: mySenderType,
              }),
            }
          );

          if (!apiResponse.ok) {
            const errorData = await apiResponse.json();
            throw new Error(errorData.error || 'Fallback POST failed');
          }
          setLastMessageRefresh(Date.now()); // Refresh to sync
        } catch (error) {
          console.error(' [Customer] Fallback POST error:', error);
          setMessages(prev => prev.filter(msg => msg.id !== tempMessageId));
        } finally {
          setSendingMessage(false);
        }
      } else {
        
        setSendingMessage(false);
        // Trigger refresh to ensure sync
        setTimeout(() => {
          
          setLastMessageRefresh(Date.now());
        }, 500);
      }
    });
  };


  const handleConsultationSelect = async (consultation: Consultation) => {
    

    // If designer_user_id is missing, fetch it now
    if (consultation.designer_id && !consultation.designer_user_id) {
      
      try {
        const designerResponse = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/designer_profiles?id=${consultation.designer_id}`
        );
        const designerData = await designerResponse.json();

        // FIX: Access the nested data object
        const designerUserId = designerData.data?.user_id;
        

        const enrichedConsultation = {
          ...consultation,
          designer_user_id: designerUserId,
        };

        setSelectedConsultation(enrichedConsultation);

        // Update the consultations array
        setConsultations(prev => prev.map(c =>
          c.id === consultation.id ? enrichedConsultation : c
        ));
      } catch (error) {
        console.error('Error fetching designer user_id:', error);
        setSelectedConsultation(consultation);
      }
    } else {
      setSelectedConsultation(consultation);
    }

    setMessages([]);
  };

  // Helper functions
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n.charAt(0))
      .join("")
      .toUpperCase();
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "completed":
        return "bg-blue-100 text-blue-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // If user is not loaded yet, show loading
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-gray-200 border-t-black rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading consultations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="flex-1">
        <div className="container-custom py-8 h-full">
          <div className="grid grid-cols-12 gap-6 h-full">
            {/* Left Panel - My Consultations */}
            <div className="col-span-4 max-h-screen overflow-y-auto bg-white rounded-lg shadow-lg">
              <div className="flex flex-col h-full">
                <div className="p-4 border-b border-gray-200 flex-shrink-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-gray-900">
                      My Consultation Requests
                    </h3>
                    <div className="flex items-center gap-2">
                      <MessageCircle className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {consultations.length}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 hover:scrollbar-thumb-gray-400">
                  <div className="space-y-1">
                    {consultationsLoading ? (
                      <div className="p-6 text-center text-gray-500">
                        <div className="w-6 h-6 border-2 border-gray-200 border-t-black rounded-full animate-spin mx-auto mb-2"></div>
                        <p>Loading consultations...</p>
                      </div>
                    ) : consultations.length === 0 ? (
                      <div className="p-6 text-center text-gray-500">
                        <MessageCircle className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                        <p>No consultations yet</p>
                        <p className="text-sm text-gray-400 mt-1">
                          Your consultation requests will appear here
                        </p>
                      </div>
                    ) : (
                      consultations.map((consultation) => (
                        <div
                          key={consultation.id}
                          className={`p-4 cursor-pointer hover:bg-gray-50 border-b border-gray-100 transition-colors ${selectedConsultation?.id === consultation.id
                            ? "bg-blue-50 border-l-4 border-l-blue-500"
                            : ""
                            }`}
                          onClick={() => handleConsultationSelect(consultation)}
                        >
                          <div className="flex items-start space-x-3">
                            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                              <User className="w-5 h-5 text-purple-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1">
                                <p className="font-medium text-gray-900 truncate">
                                  {consultation.designer_name || "Designer"}
                                </p>
                                <span
                                  className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                                    consultation.status
                                  )}`}
                                >
                                  {consultation.status}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600 truncate mb-2">
                                {consultation.project_type} • {consultation.budget}
                              </p>
                              <div className="flex items-center text-xs text-gray-500">
                                <Clock className="h-3 w-3 mr-1" />
                                {formatDate(consultation.preferred_date)} at{" "}
                                {consultation.preferred_time}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Panel - Chat */}
            <div className="col-span-8 max-h-screen overflow-y-auto bg-white rounded-lg shadow-lg ">
              <div className="h-full border-0 flex flex-col">
                {selectedConsultation ? (
                  <>
                    {/* Chat Header */}
                    <div className="p-4 border-b border-gray-200 flex-shrink-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                            <User className="w-5 h-5 text-purple-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">
                              {selectedConsultation.designer_name || "Designer"}
                            </p>
                            <p className="text-sm text-gray-500">
                              Interior Designer
                            </p>
                          </div>
                        </div>
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                            selectedConsultation.status
                          )}`}
                        >
                          {selectedConsultation.status}
                        </span>
                      </div>
                    </div>

                    {/* Chat Messages */}
                    <div className="flex-1 overflow-hidden flex flex-col">
                      <div
                        ref={messagesContainerRef}
                        className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 hover:scrollbar-thumb-gray-400 p-6 space-y-4">
                        
                        

                      {/* Consultation Details */}
                      <div className="grid grid-cols-3 gap-4 mt-4 p-4 rounded-lg">
                        <div className="text-center">
                          <User className="h-4 w-4 text-gray-400 mx-auto mb-1" />
                          <p className="text-xs text-gray-600">Project Type</p>
                          <p className="text-sm font-semibold">
                            {selectedConsultation.project_type}
                          </p>
                        </div>
                        <div className="text-center">
                          <DollarSign className="h-4 w-4 text-gray-400 mx-auto mb-1" />
                          <p className="text-xs text-gray-600">Budget</p>
                          <p className="text-sm font-semibold">
                            {selectedConsultation.budget}
                          </p>
                        </div>
                        <div className="text-center">
                          <Clock className="h-4 w-4 text-gray-400 mx-auto mb-1" />
                          <p className="text-xs text-gray-600">Timeline</p>
                          <p className="text-sm font-semibold">
                            {selectedConsultation.timeline}
                          </p>
                        </div>
                      </div>
                        
                        {messages.length === 0 ? (
                          <div className="text-center text-gray-500 py-8">
                            <MessageCircle className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                            <p>No messages in this conversation yet</p>
                            <p className="text-sm text-gray-400 mt-2">
                              Start the conversation by sending a message!
                            </p>
                          </div>
                        ) : (
                          messages.map((message) => {
                            const isClient = message.sender_type === "client";
                            const isInitialMessage = message.id === "initial";

                            return (
                              <div key={message.id} data-msg-id={message.id}>
                                {isInitialMessage ? (
                                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                                    <h4 className="font-semibold text-blue-800 mb-2">
                                      Your Consultation Request
                                    </h4>
                                    <p className="text-sm text-blue-700">
                                      {message.message}
                                    </p>
                                    <p className="text-xs text-blue-600 mt-2">
                                      Submitted on {formatDate(message.created_at)}
                                    </p>
                                  </div>
                                ) : (
                                  <div
                                    className={`flex ${isClient ? "justify-end" : "justify-start"
                                      } mb-4`}
                                  >
                                    <div
                                      className={`max-w-md ${isClient ? "order-2" : "order-1"
                                        }`}
                                    >
                                      <div className="flex items-center space-x-2 mb-1">
                                        <div
                                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${isClient
                                            ? "bg-blue-100 text-blue-600"
                                            : "bg-purple-100 text-purple-600"
                                            }`}
                                        >
                                          {getInitials(
                                            message.sender_name || "Unknown"
                                          )}
                                        </div>
                                        <span className="text-xs text-gray-500">
                                          {message.sender_name} •{" "}
                                          {formatTime(message.created_at)}
                                        </span>
                                      </div>
                                      <div
                                        className={`rounded-lg p-3 ${isClient
                                          ? "bg-blue-500 text-white"
                                          : "bg-gray-100 text-gray-900"
                                          }`}
                                      >
                                        <p className="text-sm">{message.message}</p>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                    
                    {/* Chat Input */}
                    <div className="border-t border-gray-200 p-6 flex-shrink-0">
                      <div className="flex items-center space-x-3">
                        <input
                          type="text"
                          placeholder="Write a message..."
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          onKeyPress={handleKeyPress}
                          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent h-12"
                          disabled={sendingMessage}
                        />
                        <button
                          onClick={handleSendMessage}
                          disabled={!newMessage.trim() || sendingMessage}
                          className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center transition-colors h-12"
                        >
                          {sendingMessage ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <Send className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <MessageCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-lg text-gray-600 mb-2">
                        Select a consultation to start chatting
                      </p>
                      <p className="text-sm text-gray-500">
                        Choose a consultation from the list to begin your conversation
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
