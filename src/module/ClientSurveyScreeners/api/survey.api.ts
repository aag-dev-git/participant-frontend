import { http } from '../../../config/http';
import type { ScreenerQuestionsResponse } from '../types/screener.types';
import type {
  CreateParticipantTransactionRequest,
  CreateParticipantTransactionResponse,
  SaveParticipantReplyRequest,
  SaveParticipantReplyResponse,
} from '../types';

type ApiResponse<T> = { success: boolean; message: string; data: T };

function extractData<T>(response: unknown): T {
  const res = response as ApiResponse<T>;
  return res?.data !== undefined ? res.data : (res as T);
}

export interface FinishScreeningResponse {
  redirectUrl: string;
}

export interface RegisterVendorEntryResponse {
  /** false when the survey <-> vendor row already existed. */
  created: boolean;
}

export interface UpdateStatusResponse {
  success: boolean;
  data: {
    id: string;
    status: string;
    participantId: string;
  };
}

export const surveyApi = {
  /**
   * Records the survey <-> vendor row on the admin backend when an entry URL is opened.
   * `entryUrl` is the full URL the participant opened.
   */
  registerVendorEntry: (surveyId: string, vendorId: string, entryUrl: string) =>
    http
      .post<ApiResponse<RegisterVendorEntryResponse>, { entryUrl: string }>(
        `/survey/${surveyId}/vendors/${vendorId}/entry`,
        { entryUrl },
      )
      .then(extractData<RegisterVendorEntryResponse>),

  getQuestionsBySurvey: (surveyId: string) =>
    http.get<ApiResponse<ScreenerQuestionsResponse[]>>(`/survey/${surveyId}/questions`),

  createParticipantTransaction: (body: CreateParticipantTransactionRequest) =>
    http
      .post<ApiResponse<CreateParticipantTransactionResponse>, CreateParticipantTransactionRequest>(
        '/transaction',
        body,
        {},
        'participant',
      )
      .then(extractData<CreateParticipantTransactionResponse>),

  saveParticipantReply: (body: SaveParticipantReplyRequest) =>
    http.post<SaveParticipantReplyResponse, SaveParticipantReplyRequest>(
      '/reply',
      body,
      {},
      'participant',
    ),

  finishScreening: (body: { sessionId: string }) =>
    http.post<ApiResponse<FinishScreeningResponse>, { sessionId: string }>(
      '/participant/finish',
      body,
      {},
      'participant',
    ),

  terminateScreening: (body: { sessionId: string }) =>
    http.post<ApiResponse<{ success: boolean }>, { sessionId: string }>(
      '/participant/terminate',
      body,
      {},
      'participant',
    ),

  //  Update status for a session (SCREENING, QUALIFIED, etc.)
  updateStatus: (body: { sessionId: string; status: string }) =>
    http.post<ApiResponse<UpdateStatusResponse>, { sessionId: string; status: string }>(
      '/participant/update-status',
      body,
      {},
      'participant',
    ),
};
