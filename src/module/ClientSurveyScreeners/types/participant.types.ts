export interface CreateParticipantTransactionRequest {
  surveyId: string;
  vendorId: string;
  turnstileToken?: string;

  /**
   * Variable NAMES — the keys used by the vendor in the entry URL.
   * Maps to vendor columns:
   *   studyVariableName → vendor.study_variable
   *   variable2Name     → vendor.variable_2_user_id
   *   variable3Name     → vendor.variable_3
   */
  studyVariableName?: string; // e.g. "sId"
  variable2Name?: string; // e.g. "uid"
  variable3Name?: string; // e.g. "pid"

  /**
   * Variable VALUES — actual values from the entry URL.
   * Each goes into its own column in participant_transaction.
   */
  variable1Value: string;
  variable2Value?: string;
  variable3Value?: string;

  entryUrl: string;

  /** Convenience alias — mirrors variable2Value when slot 2 is "uid" */
  uid?: string;
}

export interface CreateParticipantTransactionResponse {
  id: number;
  participantUuid: string;
  sessionId: string;
  surveyId: string;
  vendorId: string;
  statusId: number;
  createdAt: string;

  studyVariableName?: string;
  variable2Name?: string;
  variable3Name?: string;
  variable1Value?: string;
  variable2Value?: string;
  variable3Value?: string;
  vendorUid?: string;

  surveyStatus?: string;
}

export interface SaveParticipantReplyRequest {
  sessionId: string;
  participantId: string;
  surveyId: string;
  questionId: string;
  answer: Record<string, unknown>;
  totalQuestions?: number;
}

export interface SaveParticipantReplyResponse {
  success: boolean;
  nextQuestionId?: string | null;
  progress: number;
}
