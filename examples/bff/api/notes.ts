import type { VercelRequest, VercelResponse } from '@vercel/node';
import fetch from 'node-fetch';
import cors from 'cors';

// Helper to run middleware
const runMiddleware = (req: VercelRequest, res: VercelResponse, fn: Function) => {
  return new Promise((resolve, reject) => {
    fn(req, res, (result: any) => {
      if (result instanceof Error) {
        return reject(result);
      }
      return resolve(result);
    });
  });
};

// Cache for JWT token (in a real-world scenario, consider a more robust caching mechanism like Redis)
let cachedJwtToken: string | null = null;
let tokenExpiryTime: number | null = null;

async function getJwtToken(targetEndpoint: string, username?: string, password?: string): Promise<string> {
  // If token is cached and not expired, return it
  if (cachedJwtToken && tokenExpiryTime && Date.now() < tokenExpiryTime) {
    return cachedJwtToken;
  }

  if (!username || !password) {
    throw new Error('Authentication credentials (username/password) are not set.');
  }

  const authUrl = new URL('/auth/login', targetEndpoint).toString();

  try {
    const authResponse = await fetch(authUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });

    if (!authResponse.ok) {
      const errorText = await authResponse.text();
      throw new Error(`Authentication failed: ${authResponse.status} - ${errorText}`);
    }

    const authData = await authResponse.json() as { token?: string };
    if (!authData.token) {
      throw new Error('Authentication response did not contain a token.');
    }

    // Cache the token and set an expiry time (e.g., 5 minutes before actual expiry or a fixed duration)
    cachedJwtToken = authData.token;
    // Assuming token is valid for 1 hour, set expiry to 55 minutes from now
    tokenExpiryTime = Date.now() + (55 * 60 * 1000); 

    return authData.token;
  } catch (error) {
    console.error('JWT Token retrieval error:', error);
    throw error;
  }
}

export default async function (req: VercelRequest, res: VercelResponse) {
  const targetUrl = process.env.TARGET_ENDPOINT;
  const authUsername = process.env.AUTH_USERNAME;
  const authPassword = process.env.AUTH_PASSWORD;

  if (!targetUrl) {
    return res.status(500).send('TARGET_ENDPOINT environment variable is not set.');
  }
  
  // Setup and run CORS middleware
  await runMiddleware(req, res, cors());

  // If the request is an OPTIONS pre-flight, the CORS middleware will have ended the response.
  if (res.writableEnded) {
    return;
  }

  if (!authUsername || !authPassword) {
    return res.status(500).send('Authentication credentials (AUTH_USERNAME/AUTH_PASSWORD) are not set.');
  }

  try {
    // Get JWT token
    const jwtToken = await getJwtToken(targetUrl, authUsername, authPassword);

    const { method, body, url: reqUrl } = req;

    if (!reqUrl) {
      return res.status(400).send('Bad Request');
    }

    // The path from the incoming request is in req.url.
    // The routing rule in vercel.json is "/api/(.*)", so we remove the "/api" prefix.
    const forwardedPath = reqUrl.substring('/api'.length);

    // Construct the full target URL, preserving the path and query string.
    const url = new URL(forwardedPath, targetUrl);

    const headersToForward: { [key: string]: string } = {};
    for (const [key, value] of Object.entries(req.headers)) {
        if (typeof value === 'string') {
            // Exclude headers that should not be forwarded to the target service
            if (key.toLowerCase().startsWith('x-vercel-') || ['host', 'x-forwarded-host', 'x-forwarded-proto', 'x-forwarded-for', 'authorization'].includes(key.toLowerCase())) {
                continue;
            }
            headersToForward[key] = value;
        }
    }

    // Set the essential headers for the target
    headersToForward['host'] = new URL(targetUrl).host;
    headersToForward['Authorization'] = `Bearer ${jwtToken}`;

    const response = await fetch(url.toString(), {
      method: method,
      headers: headersToForward,
      body: method !== 'GET' && method !== 'HEAD' ? JSON.stringify(body) : undefined,
    });

    // Forward the status and headers from the target response
    res.status(response.status);
    // The Access-Control-Allow-Origin is already set by the cors middleware
    response.headers.forEach((value, key) => {
        if (key.toLowerCase() !== 'transfer-encoding' && key.toLowerCase() !== 'access-control-allow-origin') {
            res.setHeader(key, value);
        }
    });

    // Forward the body
    if (response.body) {
      response.body.pipe(res);
    } else {
      res.end();
    }
  } catch (error) {
    console.error('Proxy error:', error);
    res.status(500).send('Proxy encountered an error.');
  }
}