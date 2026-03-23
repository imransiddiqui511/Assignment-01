// src/types/chat.ts

export type MessageType = 'text' | 'event' | 'ai' | 'human';
export type SenderType = 'system' | 'user' | 'ai_astrologer' | 'human_astrologer';
export type FeedbackType = 'liked' | 'disliked' | null;

export interface Message {
    id: string;
    sender: SenderType;
    text: string;
    timestamp: number;
    type: MessageType;
    hasFeedback?: boolean;
    feedbackType?: FeedbackType;
    replyTo?: string;
}