import { useState, useEffect, useCallback } from 'react';

export interface SessionData {
  sessionId: string;
  sessionName: string;
  createdAt: string;
  lastMessageAt: string;
  messageCount: number;
  isActive: boolean;
}

export interface AgentSessions {
  activeSessionId: string;
  sessions: SessionData[];
}

export interface SessionStorage {
  [agentId: string]: AgentSessions;
}

const STORAGE_KEY = 'agentflow_sessions';

export function useSessionStorage() {
  const [sessionStorage, setSessionStorage] = useState<SessionStorage>({});
  const [isLoaded, setIsLoaded] = useState(false);

  // Load sessions from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as SessionStorage;
        setSessionStorage(parsed);
      }
    } catch (error) {
      console.error('Failed to load session storage:', error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save sessions to localStorage whenever sessionStorage changes
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(sessionStorage));
      } catch (error) {
        console.error('Failed to save session storage:', error);
      }
    }
  }, [sessionStorage, isLoaded]);

  // Generate a unique session ID
  const generateSessionId = useCallback(() => {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  // Get active session for an agent
  const getActiveSession = useCallback((agentId: number): string => {
    const agentKey = agentId.toString();
    const agentSessions = sessionStorage[agentKey];
    
    if (agentSessions && agentSessions.activeSessionId) {
      return agentSessions.activeSessionId;
    }
    
    // Create new session if none exists
    const newSessionId = generateSessionId();
    const newSession: SessionData = {
      sessionId: newSessionId,
      sessionName: `Chat ${new Date().toLocaleDateString()}`,
      createdAt: new Date().toISOString(),
      lastMessageAt: new Date().toISOString(),
      messageCount: 0,
      isActive: true
    };
    
    setSessionStorage(prev => ({
      ...prev,
      [agentKey]: {
        activeSessionId: newSessionId,
        sessions: [newSession]
      }
    }));
    
    return newSessionId;
  }, [sessionStorage, generateSessionId]);

  // Create a new session for an agent
  const createNewSession = useCallback((agentId: number, sessionName?: string): string => {
    const agentKey = agentId.toString();
    const newSessionId = generateSessionId();
    const now = new Date().toISOString();
    
    const newSession: SessionData = {
      sessionId: newSessionId,
      sessionName: sessionName || `Chat ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`,
      createdAt: now,
      lastMessageAt: now,
      messageCount: 0,
      isActive: true
    };
    
    setSessionStorage(prev => {
      const currentAgent = prev[agentKey] || { activeSessionId: '', sessions: [] };
      
      // Mark previous sessions as inactive
      const updatedSessions = currentAgent.sessions.map(session => ({
        ...session,
        isActive: false
      }));
      
      return {
        ...prev,
        [agentKey]: {
          activeSessionId: newSessionId,
          sessions: [...updatedSessions, newSession]
        }
      };
    });
    
    return newSessionId;
  }, [generateSessionId]);

  // Set active session for an agent
  const setActiveSession = useCallback((agentId: number, sessionId: string) => {
    const agentKey = agentId.toString();
    
    setSessionStorage(prev => {
      const currentAgent = prev[agentKey];
      if (!currentAgent) return prev;
      
      // Update session activity status
      const updatedSessions = currentAgent.sessions.map(session => ({
        ...session,
        isActive: session.sessionId === sessionId
      }));
      
      return {
        ...prev,
        [agentKey]: {
          ...currentAgent,
          activeSessionId: sessionId,
          sessions: updatedSessions
        }
      };
    });
  }, []);

  // Update session metadata (last message time, message count)
  const updateSession = useCallback((agentId: number, sessionId: string, updates: Partial<SessionData>) => {
    const agentKey = agentId.toString();
    
    setSessionStorage(prev => {
      const currentAgent = prev[agentKey];
      if (!currentAgent) return prev;
      
      const updatedSessions = currentAgent.sessions.map(session => 
        session.sessionId === sessionId 
          ? { ...session, ...updates, lastMessageAt: new Date().toISOString() }
          : session
      );
      
      return {
        ...prev,
        [agentKey]: {
          ...currentAgent,
          sessions: updatedSessions
        }
      };
    });
  }, []);

  // Delete a session
  const deleteSession = useCallback((agentId: number, sessionId: string) => {
    const agentKey = agentId.toString();
    
    setSessionStorage(prev => {
      const currentAgent = prev[agentKey];
      if (!currentAgent) return prev;
      
      const updatedSessions = currentAgent.sessions.filter(s => s.sessionId !== sessionId);
      
      // If we're deleting the active session, set a new active session
      let newActiveSessionId = currentAgent.activeSessionId;
      if (currentAgent.activeSessionId === sessionId) {
        if (updatedSessions.length > 0) {
          newActiveSessionId = updatedSessions[updatedSessions.length - 1].sessionId;
          // Mark the new active session
          updatedSessions[updatedSessions.length - 1].isActive = true;
        } else {
          // Create a new session if no sessions remain
          const newSessionId = generateSessionId();
          const newSession: SessionData = {
            sessionId: newSessionId,
            sessionName: `Chat ${new Date().toLocaleDateString()}`,
            createdAt: new Date().toISOString(),
            lastMessageAt: new Date().toISOString(),
            messageCount: 0,
            isActive: true
          };
          updatedSessions.push(newSession);
          newActiveSessionId = newSessionId;
        }
      }
      
      return {
        ...prev,
        [agentKey]: {
          activeSessionId: newActiveSessionId,
          sessions: updatedSessions
        }
      };
    });
  }, [generateSessionId]);

  // Get all sessions for an agent
  const getAgentSessions = useCallback((agentId: number): SessionData[] => {
    const agentKey = agentId.toString();
    return sessionStorage[agentKey]?.sessions || [];
  }, [sessionStorage]);

  // Rename a session
  const renameSession = useCallback((agentId: number, sessionId: string, newName: string) => {
    updateSession(agentId, sessionId, { sessionName: newName });
  }, [updateSession]);

  return {
    isLoaded,
    getActiveSession,
    createNewSession,
    setActiveSession,
    updateSession,
    deleteSession,
    getAgentSessions,
    renameSession,
    sessionStorage
  };
}
