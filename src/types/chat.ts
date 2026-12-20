export type MessageRole = "user" | "assistant" | "system";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
}

export interface ChatRequest {
  messages: ChatMessage[];
}

export interface ChatResponse {
  message: ChatMessage;
  error?: string;
}

export type DataAction = "search" | "create" | "update" | "delete";

export interface DataRequest {
  action: DataAction;
  resource: string;
  query?: string;
  data?: Record<string, unknown>;
  id?: string;
  confirm?: boolean;
}

export interface DataResponse {
  success: boolean;
  data?: unknown;
  message: string;
  requiresConfirmation?: boolean;
  error?: string;
}

export interface ChatAction {
  type: "search" | "create" | "update" | "delete" | "respond";
  resource?: string;
  query?: string;
  data?: Record<string, unknown>;
  id?: string;
  content?: string;
  requiresConfirmation?: boolean;
}
