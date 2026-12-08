import { APIRequestContext, APIResponse } from '@playwright/test';
import { TestUser } from '../data/userBuilder';

export interface Session {
  token: string;
  basketId: number;
}

/**
 * Wraps Juice Shop's user and login endpoints.
 * API clients only send requests and return responses; tests decide pass or fail.
 *
 * Tip: confirm endpoint paths and payloads in your browser's DevTools > Network tab
 * while registering and logging in manually.
 */
export class AuthApi {
  constructor(private readonly request: APIRequestContext) {}

  register(user: TestUser): Promise<APIResponse> {
    return this.request.post('/api/Users', {
      data: {
        email: user.email,
        password: user.password,
        passwordRepeat: user.password,
        securityQuestion: { id: 1 },
        securityAnswer: user.securityAnswer,
      },
    });
  }

  changePassword(token: string, current: string, newPassword: string): Promise<APIResponse> {
    return this.request.get('/rest/user/change-password', {
      headers: { Authorization: `Bearer ${token}` },
      params: { current, new: newPassword, repeat: newPassword },
    });
  }

  login(email: string, password: string): Promise<APIResponse> {
    return this.request.post('/rest/user/login', {
      data: { email, password },
    });
  }

  /**
   * Logs in and returns what the browser needs to be "logged in": the auth token and
   * the user's basket id. Fails loudly if login doesn't work.
   */
  async getSession(email: string, password: string): Promise<Session> {
    const response = await this.login(email, password);
    if (!response.ok()) {
      throw new Error(`Login failed for ${email}: ${response.status()} ${await response.text()}`);
    }
    const body = await response.json();
    return { token: body.authentication.token, basketId: body.authentication.bid };
  }
}
