import { Recommendation } from "@/types";


export type RecommendationItemType = Recommendation

export type AnalyseDetailsApiResponse = {
    id: string;
    job_description: string;
    keywords_found: string[];
    keywords_missing: string[];
    conversation_id: string;
    score_ats: number;
    score_competences: number;
    score_experience: number;
    score_global: number;
    recommandations: RecommendationItemType[];
    ai_model: string
    ai_provider: string
    cv_id: string | null;
    created_at: string
    updated_at: string

}


export interface MessageApiResponse {
    id: string;
    conversation_id: string;
    content: string;
    role: string;
    /** What the model thought before answering; null for a model that does not think. */
    reasoning?: string | null;
    created_at: string;
}

export interface ChatHistoryApiResponse {
    conversation_id: string | null;
    title: string | null;
    messages: MessageApiResponse[];
}



/** Modèle d'une discussion, taille de sa fenêtre de contexte et part utilisée. */
export interface ChatContextApiResponse {
    /** null avant le premier message : la discussion n'existe pas encore. */
    conversation_id: string | null;
    provider: string;
    model: string;
    /** En tokens ; null quand le fournisseur ne la publie pas (OpenAI) ou ne répond pas. */
    context_window: number | null;
    /** Estimation de la taille du prochain prompt, pas un décompte du fournisseur. */
    used_tokens: number;
    /** Part de la fenêtre utilisée ; null quand la fenêtre est inconnue. */
    usage_percent: number | null;
}
