export type AIProvider = 'gemini' | 'openai' | 'anthropic';
export interface AIRequestPayload {
    provider?: AIProvider;
    model?: string;
    prompt?: string;
    moduleScope?: string;
    action?: 'chat' | 'status' | 'test';
    useInteractionsApi?: boolean;
}
export interface AIHandlerResponse {
    status: number;
    body: Record<string, unknown>;
}
export interface DiscoveredModel {
    id: string;
    displayName: string;
}
export declare function getProvidersStatusAsync(forceRefresh?: boolean): Promise<AIHandlerResponse>;
export declare function getProvidersStatus(): AIHandlerResponse;
export declare function handleAIRequest(authHeader: string | undefined, payload: AIRequestPayload): Promise<AIHandlerResponse>;
