import { ApiResponse } from "../../../cores/interfaces/response.interface";

export interface LoginDto {
  username: string;
  password: string;
}

export interface RegisterDto {
  username: string;
  email: string;
  password: string;
}

// Response interfaces matching backend
export interface AuthTokens {
  accessToken: string;
}

export interface UserData {
  id: number;
  username: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponseData {
  user: UserData;
  tokens: AuthTokens;
}

export type AuthResponse = ApiResponse<AuthResponseData>;