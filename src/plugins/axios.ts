import AuthService from '@/auth/AuthService';
import axios, {AxiosError, AxiosResponse} from 'axios';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_ROTEIRO_BACKEND,
});

client.interceptors.request.use(
  async (config) => {
    const user = await AuthService.getUser();
    if (user) {
      config.headers.Authorization = `Bearer ${user.access_token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

client.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error) => {
    if (isUnauthenticated(error)) {
      window.location.href = '/login';
      return Promise.reject(error);
    }
    if (isUnauthorized(error)) {
      window.location.href = '/forbidden';
      return Promise.reject(error);
    }

    const errorMessage = tratarErroPadrao(error);

    return Promise.reject({
      ...error,
      friendlyMessage: errorMessage,
    });
  }
);

export default client;

export type ErrorResponse = {
  timestamp: Date;
  message: string;
  details: string;
};

export function tratarErroPadrao(error): string {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ErrorResponse>;

    if (axiosError.response) {
      return axiosError.response.data.message;
    } else if (axiosError.request) {
      console.error('No response received:', axiosError.request);
      return 'Erro ao tentar se comunicar com o servidor';
    } else {
      console.error('Error setting up the request:', axiosError.message);
      return 'Erro ao tentar se comunicar com o servidor';
    }
  } else {
    console.error('Unexpected error:', error);
    return 'Erro inesperado ocorreu. Por favor, tente novamente mais tarde.';
  }
}

export function isUnauthorized(error): boolean {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ErrorResponse>;
    return axiosError.response?.status === 403;
  }
  return false;
}

export function isUnauthenticated(error): boolean {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ErrorResponse>;
    return axiosError.response?.status === 401;
  }
  return false;
}
