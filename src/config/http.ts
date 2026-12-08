import { apiClient, apiParticipant } from './apiClient';
import type { AxiosRequestConfig } from 'axios';

const api = {
  client: apiClient,
  participant: apiParticipant,
};

/**
 * Small HTTP helper built on top of the shared Axios client.
 *
 * Use this in feature API files so components receive only the response data,
 * not the full Axios response object.
 */
export const http = {
  /**
   * Sends a GET request and returns the response body.
   *
   * @template T Expected response body type.
   * @param url API path relative to VITE_SURVEY_ADMIN_BACKEND_URL.
   * @param config Optional Axios request config, such as query params or headers.
   * @param client API client to use ('client' or 'participant'). Defaults to 'client'.
   */
  get: async <T>(
    url: string,
    config: AxiosRequestConfig = {},
    client: 'client' | 'participant' = 'client',
  ) => {
    const { data } = await api[client].get<T>(url, config);
    return data;
  },

  /**
   * Sends a POST request with a request body and returns the response body.
   *
   * @template T Expected response body type.
   * @template B Request body type.
   * @param url API path relative to VITE_SURVEY_ADMIN_BACKEND_URL.
   * @param body Payload sent in the request body.
   * @param config Optional Axios request config, such as query params or headers.
   * @param client API client to use ('client' or 'participant'). Defaults to 'client'.
   */
  post: async <T, B>(
    url: string,
    body: B,
    config: AxiosRequestConfig = {},
    client: 'client' | 'participant' = 'client',
  ) => {
    const { data } = await api[client].post<T>(url, body, config);

    return data;
  },

  /**
   * Sends a PUT request for full-resource updates and returns the response body.
   *
   * @template T Expected response body type.
   * @template B Request body type.
   * @param url API path relative to VITE_SURVEY_ADMIN_BACKEND_URL.
   * @param body Payload sent in the request body.
   * @param config Optional Axios request config, such as query params or headers.
   * @param client API client to use ('client' or 'participant'). Defaults to 'client'.
   */
  put: async <T, B>(
    url: string,
    body: B,
    config: AxiosRequestConfig = {},
    client: 'client' | 'participant' = 'client',
  ) => {
    const { data } = await api[client].put<T>(url, body, config);

    return data;
  },

  /**
   * Sends a PATCH request for partial updates and returns the response body.
   *
   * @template T Expected response body type.
   * @template B Request body type.
   * @param url API path relative to VITE_SURVEY_ADMIN_BACKEND_URL.
   * @param body Partial payload sent in the request body.
   * @param config Optional Axios request config, such as query params or headers.
   * @param client API client to use ('client' or 'participant'). Defaults to 'client'.
   */
  patch: async <T, B>(
    url: string,
    body: B,
    config: AxiosRequestConfig = {},
    client: 'client' | 'participant' = 'client',
  ) => {
    const { data } = await api[client].patch<T>(url, body, config);

    return data;
  },

  /**
   * Sends a DELETE request and returns the response body.
   *
   * @template T Expected response body type.
   * @param url API path relative to VITE_SURVEY_ADMIN_BACKEND_URL.
   * @param config Optional Axios request config, such as query params or headers.
   * @param client API client to use ('client' or 'participant'). Defaults to 'client'.
   */
  delete: async <T>(
    url: string,
    config: AxiosRequestConfig = {},
    client: 'client' | 'participant' = 'client',
  ) => {
    const { data } = await api[client].delete<T>(url, config);

    return data;
  },
};

export { apiClient, apiParticipant };
export const API_BASE = import.meta.env.VITE_SURVEY_ADMIN_BACKEND_URL;
