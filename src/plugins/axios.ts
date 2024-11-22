import axios, {AxiosError} from 'axios';

export default axios.create({
    baseURL: import.meta.env.VITE_API_ROTEIRO_BACKEND
});

export type ErrorResponse = {
    timestamp: Date;
    message: string;
    details: string;
}

export function tratarErroPadrao(error) : string{
    if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<ErrorResponse>;

        if (axiosError.response) {
            return axiosError.response.data.message;

        } else if (axiosError.request) {
            console.error('No response received:', axiosError.request);
            return "Erro ao tentar se comunicar com o servidor";
        } else {
            console.error('Error setting up the request:', axiosError.message);
            return"Erro ao tentar se comunicar com o servidor";
        }
    } else {
        console.error('Unexpected error:', error);
        return "Erro inesperado ocorreu. Por favor, tente novamente mais tarde.";
    }
}

