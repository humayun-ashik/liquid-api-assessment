import type { APIRequestContext, APIResponse } from '@playwright/test';
import { requestTimeoutMs } from '../config/config';

/** Send a GET request and fail with endpoint and response details on bad status. */
export async function getResponse(
  request: APIRequestContext,
  endpoint: string,
  expectedStatus = 200,
): Promise<APIResponse> {
  let response: APIResponse;

  try {
    response = await request.get(endpoint, { timeout: requestTimeoutMs });
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`GET ${endpoint} failed before receiving a response: ${detail}`);
  }

  if (response.status() !== expectedStatus) {
    const body = (await response.text()).slice(0, 500);
    throw new Error(
      `GET ${endpoint} expected HTTP ${expectedStatus}, received ${response.status()} ` +
        `(${response.headers()['content-type'] ?? 'no content-type'}). ` +
        `Response excerpt: ${body || '<empty>'}`,
    );
  }

  return response;
}

/** Fetch JSON while checking the response media type at runtime. */
export async function getJson(
  request: APIRequestContext,
  endpoint: string,
  expectedStatus = 200,
): Promise<unknown> {
  const response = await getResponse(request, endpoint, expectedStatus);
  const contentType = response.headers()['content-type'] ?? '';

  if (!contentType.toLowerCase().includes('application/json')) {
    const body = (await response.text()).slice(0, 500);
    throw new Error(
      `GET ${endpoint} expected a JSON response, received content-type ` +
        `${contentType || '<missing>'}. Response excerpt: ${body || '<empty>'}`,
    );
  }

  try {
    return await response.json();
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`GET ${endpoint} returned invalid JSON: ${detail}`);
  }
}
