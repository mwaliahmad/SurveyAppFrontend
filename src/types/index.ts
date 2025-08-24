export interface User {
    id: string;
    email: string;
    fullName: string;
}

export interface Question {
    id: string;
    title: string;
    description?: string;
    inputType: 'text' | 'number' | 'email' | 'select' | 'checkbox' | 'radio';
    options?: string[];
    required: boolean;
    order: number;
}

export interface UserResponse {
    updatedAt: string | number | Date;
    createdAt: string | number | Date;
    id: string;
    userId: string;
    questionId: string;
    response: string;
    question: Question;
}


export interface Progress { 
    totalQuestions: number;
    answeredQuestions: number;
    progress: number;
    responses: UserResponse[];
}

export interface AuthContextType {
    user: User | null;
    login: (email: string, password: string) => Promise<void>;
    signup: (email: string, fullName: string, password: string) => Promise<void>;
    logout: () => void;
    loading: boolean;
}


export interface ProtectedRouteProps {
    children: React.ReactNode;
}