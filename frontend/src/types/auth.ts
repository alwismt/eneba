export interface UserProfile {
  id: string;
  name: string;
  email: string;
  initials: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegistrationRequest {
  name: string;
  email: string;
  password: string;
}

export interface AuthSession {
  user: UserProfile;
  accessToken: string;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordUpdateRequest {
  token?: string;
  password: string;
}
