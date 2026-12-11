import { http } from '../../../config/http';

type ApiResponse<T> = { success: boolean; message: string; data: T };

function extractData<T>(response: unknown): T {
  const res = response as ApiResponse<T>;
  return res?.data !== undefined ? res.data : (res as T);
}

export interface SessionInfo {
  id: string;
  participantId: string;
  surveyId: string;
  vendorId: string | null;
  status: string;
  progress: number;
  startedAt: string;
  completedAt: string | null;
}

export interface VendorRedirectResponse {
  vendorUrl: string;
}

export interface CaptchaSettings {
  isCaptchaEnabled: boolean;
}

export const participantApi = {
  getCaptchaSettings: () =>
    http
      .get<ApiResponse<CaptchaSettings>>('/participant/captcha-settings', {}, 'participant')
      .then(extractData<CaptchaSettings>),

  getSession: (sessionId: string) =>
    http
      .get<ApiResponse<SessionInfo>>(`/participant/session/${sessionId}`, {}, 'participant')
      .then(extractData<SessionInfo>),

  getVendorRedirect: async (params: { sessionId: string; status: string }) => {
    console.log(' Fetching vendor redirect:', params);

    try {
      const response = await http.get<ApiResponse<{ vendorUrl: string }>>(
        `/participant/vendor-redirect?sessionId=${params.sessionId}&status=${params.status}`,
        {},
        'participant',
      );

      if (response) {
        if (response.data?.vendorUrl) {
          console.log(` Vendor ${params.status} URL:`, response.data.vendorUrl);
          return { vendorUrl: response.data.vendorUrl };
        }
        const direct = response as unknown as Partial<VendorRedirectResponse>;
        if (direct.vendorUrl) {
          console.log(` Vendor ${params.status} URL (direct):`, direct.vendorUrl);
          return { vendorUrl: direct.vendorUrl };
        }
      }

      console.warn(` No vendor URL found for status: ${params.status}`, response);
      return null;
    } catch (error) {
      console.error(` Failed to fetch vendor redirect for status: ${params.status}`, error);
      return null;
    }
  },

  /**
   * Call the client survey callback directly
   * Format: /callback/{status}?sessionId=xxx&surveyId=xxx&respondentId=xxx
   */
  sendCallback: (params: {
    sessionId: string;
    status: string;
    surveyId?: string;
    respondentId?: string;
  }) => {
    const { sessionId, status, surveyId, respondentId } = params;
    const baseUrl =
      import.meta.env.VITE_PARTICIPANT_BACKEND_URL || 'https://participant.company.com/api';

    let url = `${baseUrl}/callback/${status}?sessionId=${sessionId}`;
    if (surveyId) url += `&surveyId=${surveyId}`;
    if (respondentId) url += `&respondentId=${respondentId}`;

    console.log(`🔗 Sending callback to: ${url}`);
    window.location.href = url;
  },
};
