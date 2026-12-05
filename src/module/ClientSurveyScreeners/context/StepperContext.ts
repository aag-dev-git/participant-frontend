import { createContext } from 'react';
import type { MappedScreenerQuestion } from '../utils/mapScreenerQuestions';

export type ScreenerAnswer = string | number | string[] | Record<string, unknown>;

export type { MappedScreenerQuestion };

interface StepperContextType {
  questions: MappedScreenerQuestion[];
  isQuestionsLoading: boolean;
  currentStep: number;
  totalSteps: number;
  nextStep: (answer?: ScreenerAnswer) => Promise<boolean>;
  prevStep: () => void;
  goToStep: (step: number) => void;
  isLastStep: boolean;
  isFirstStep: boolean;
  currentComponent: 'welcome' | 'screener' | 'redirect' | 'terminate';
  onComponentChange: (component: 'welcome' | 'screener' | 'redirect' | 'terminate') => void;
  setTerminationData: (
    data: {
      statusCode: 'TERMINATED' | 'QUOTA_FULL' | 'SECURITY_FAIL';
      callbackStatus: string;
      reason: string;
      step: number;
      questionId: string;
      selectedOption: string;
      vendorRedirectUrl?: string;
    } | null,
  ) => void;
  sessionInfo: {
    participantUuid: string;
    sessionId: string;
    surveyId?: string;
    vendorUid?: string; //  Add vendorUid here
  } | null;
  setSessionInfo: (
    sessionInfo: {
      participantUuid: string;
      sessionId: string;
      surveyId?: string;
      vendorUid?: string; //  Add vendorUid here
    } | null,
  ) => void;
  answers: Record<number, ScreenerAnswer>;
  setAnswers: (
    answers:
      | Record<number, ScreenerAnswer>
      | ((prev: Record<number, ScreenerAnswer>) => Record<number, ScreenerAnswer>),
  ) => void;
  setAnswer: (step: number, value: ScreenerAnswer) => void;
  onFinish: () => void;
  isTrackUserIsLoading: boolean;
  isReplyLoading: boolean;
  isFinishing: boolean;
  surveyLiveUrl?: string;
  surveyTestUrl?: string;
  surveyId?: string;
  terminateScreening: () => Promise<void>;
  terminationData: {
    statusCode: 'SCREENER_TERMINATE' | 'TERMINATED' | 'QUOTA_FULL' | 'SECURITY_FAIL';
    callbackStatus: string;
    reason: string;
    step: number;
    questionId: string;
    selectedOption: string;
    vendorRedirectUrl?: string;
  } | null;
  clientRedirectUrl?: string;
}

export const StepperContext = createContext<StepperContextType | undefined>(undefined);
