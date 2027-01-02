import { create } from "zustand";

export interface Message {
  id: string;
  clientId?: string;
  user: string;
  name: string;
  content: string;
  timestamp: Date;
  pending?: boolean;
}

interface ChatStore {
  roomId?: string;
  messages: Message[];
  isOpen: boolean;
  unreadCount: number;
  setIsOpen: (isOpen: boolean) => void;
  setRoomId: (roomId: string) => void;
  addMessage: (message: Message) => void;
  removeMessage: (idOrClientId: string) => void;
  setMessages: (messages: Message[]) => void;
  incrementUnread: () => void;
  resetUnread: () => void;
  clearMessages: () => void;
}

const useChatStore = create<ChatStore>((set) => ({
  messages: [],
  isOpen: false,
  unreadCount: 0,
  setIsOpen: (isOpen: boolean) =>
    set((state) => ({
      isOpen,
      unreadCount: isOpen ? 0 : state.unreadCount,
    })),
  setRoomId: (roomId: string) => set({ roomId }),
  addMessage: (incoming) =>
    set((state) => {
      // Exact server/local ID already present — ignore duplicate
      if (state.messages.some((m) => m.id === incoming.id)) {
        return state;
      }

      // Replace matching optimistic message in place (prevents flash & duplicates)
      const pendingIndex = state.messages.findIndex(
        (m) =>
          m.pending &&
          ((incoming.clientId && m.clientId === incoming.clientId) ||
            (!incoming.clientId &&
              m.user === incoming.user &&
              m.content === incoming.content))
      );

      if (pendingIndex !== -1) {
        const next = [...state.messages];
        const existing = next[pendingIndex];
        next[pendingIndex] = {
          ...incoming,
          clientId: existing.clientId ?? incoming.clientId,
          pending: false,
        };
        return { messages: next };
      }

      return { messages: [...state.messages, incoming] };
    }),
  removeMessage: (idOrClientId) =>
    set((state) => ({
      messages: state.messages.filter(
        (m) => m.id !== idOrClientId && m.clientId !== idOrClientId
      ),
    })),
  setMessages: (messages) => set({ messages }),
  incrementUnread: () =>
    set((state) => ({ unreadCount: state.unreadCount + 1 })),
  resetUnread: () => set({ unreadCount: 0 }),
  clearMessages: () =>
    set({ messages: [], roomId: undefined, unreadCount: 0, isOpen: false }),
}));

export default useChatStore;
