import http from 'node:http';
import { URL } from 'node:url';
import type { OAuthToken } from '../types';

interface OAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  authUrl: string;
  tokenUrl: string;
  scopes: string[];
}

interface GitHubTokenResponse {
  access_token: string;
  refresh_token?: string;
  error?: string;
  error_description?: string;
  token_type?: string;
  expires_in?: number;
}

interface GoogleTokenResponse {
  access_token: string;
  refresh_token?: string;
  error?: string;
  error_description?: string;
  token_type?: string;
  expires_in?: number;
}

export class OAuthService {
  private static async createLocalServer(port: number = 54321): Promise<{ code: string }> {
    return new Promise((resolve, reject) => {
      const server = http.createServer((req, res) => {
        const url = new URL(req.url || '', `http://localhost:${port}`);
        const code = url.searchParams.get('code');

        if (code) {
          res.writeHead(200, { 'Content-Type': 'text/html' });
          res.end(`
            <html>
              <head>
                <title>Authentication Successful</title>
                <style>
                  body {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    height: 100vh;
                    margin: 0;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                  }
                  .container {
                    background: white;
                    padding: 40px;
                    border-radius: 10px;
                    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                    text-align: center;
                  }
                  h1 { color: #333; margin-bottom: 20px; }
                  p { color: #666; }
                  .success { color: #10b981; font-weight: bold; font-size: 24px; }
                </style>
              </head>
              <body>
                <div class="container">
                  <div class="success">✓</div>
                  <h1>Authentication Successful!</h1>
                  <p>You can now close this window and return to the terminal.</p>
                </div>
              </body>
            </html>
          `);

          resolve({ code });
          server.close();
        } else if (url.searchParams.get('error')) {
          res.writeHead(400, { 'Content-Type': 'text/html' });
          res.end('Authentication failed');
          reject(new Error(url.searchParams.get('error') || 'OAuth error'));
        }
      });

      server.listen(port, () => {
        console.log(`Waiting for OAuth callback on http://localhost:${port}`);
      });

      setTimeout(() => {
        server.close();
        reject(new Error('OAuth timeout'));
      }, 300000); // 5 minutes timeout
    });
  }

  static async githubOAuth(clientId: string, clientSecret: string): Promise<OAuthToken> {
    const port = 54321;
    const redirectUri = `http://localhost:${port}`;

    const authUrl = new URL('https://github.com/login/oauth/authorize');
    authUrl.searchParams.append('client_id', clientId);
    authUrl.searchParams.append('redirect_uri', redirectUri);
    authUrl.searchParams.append('scope', 'read:user,copilot');

    console.log('\n🔐 GitHub OAuth Authentication');
    console.log('Opening browser for authentication...\n');

    const open = await import('open').then(m => m.default);

    await open(authUrl.toString());

    const { code } = await this.createLocalServer(port);

    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: redirectUri,
      }),
    });

    const tokenData = await tokenResponse.json() as GitHubTokenResponse;

    if (tokenData.error) {
      throw new Error(`OAuth error: ${tokenData.error_description || tokenData.error}`);
    }

    return {
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token,
      expires_in: tokenData.expires_in,
      token_type: tokenData.token_type,
    };
  }

  static async googleOAuth(clientId: string, clientSecret: string): Promise<OAuthToken> {
    const port = 54321;
    const redirectUri = `http://localhost:${port}`;

    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.append('client_id', clientId);
    authUrl.searchParams.append('redirect_uri', redirectUri);
    authUrl.searchParams.append('response_type', 'code');
    authUrl.searchParams.append('scope', 'https://www.googleapis.com/auth/generative-ai');

    console.log('\n🔐 Google OAuth Authentication');
    console.log('Opening browser for authentication...\n');

    const open = await import('open').then(m => m.default);

    await open(authUrl.toString());

    const { code } = await this.createLocalServer(port);

    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        grant_type: 'authorization_code',
        redirect_uri: redirectUri,
      }),
    });

    const tokenData = await tokenResponse.json() as GoogleTokenResponse;

    if (tokenData.error) {
      throw new Error(`OAuth error: ${tokenData.error_description || tokenData.error}`);
    }

    return {
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token,
      expires_in: tokenData.expires_in,
      token_type: tokenData.token_type,
    };
  }
}
