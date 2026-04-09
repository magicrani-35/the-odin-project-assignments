export interface Movie {
    id: number;
    title: string;
    release_date?: string;
    poster_path?: string;
    overview?: string;
    vote_average?: number;
}

export interface Favorite {
    id?: number;
    user_id: number;
    entity_type: 'movie' | 'person';
    entity_id: number;
    created_at: string;
    title?: string;
    release_date?: string;
    poster_path?: string;
    overview?: string;
    vote_average?: number;
}

