import { useMemo, useState, useRef, useEffect } from 'react';
import { Outlet } from 'react-router';
import { StepperContext, type ScreenerAnswer } from './StepperContext';
import { useGetSurveyInfoFromQueryParams } from '../hooks/useGetSurveyInfoFromQueryParams';
import useTrackUserAction from '../hooks/useTrackUserAction';
import { useGetQuestionsBySurvey } from '../hooks/useGetQuestionsBySurvey';
import useSaveParticipantReply from '../hooks/useSaveParticipantReply';
import { mapScreenerQuestionsToFlat } from '../utils/mapScreenerQuestions';
import type { SaveParticipantReplyRequest } from '../types';
import { participantApi } from '../api/participant.api';
import { surveyApi } from '../api/survey.api';
import { TerminationService } from '../services/terminationService';

export const StepperProvider = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [currentComponent, setCurrentComponent] = useState<
    'welcome' | 'screener' | 'redirect' | 'terminate'
  >('welcome');
  const [sessionInfo, setSessionInfo] = useState<{
    participantUuid: string;
    sessionId: string;
    surveyId?: string;
    vendorUid?: string;
  } | null>(null);
  const [answers, setAnswers] = useState<Record<number, ScreenerAnswer>>({});
  const [terminationData, setTerminationData] = useState<{
    statusCode: 'SCREENER_TERMINATE' | 'TERMINATED' | 'QUOTA_FULL' | 'SECURITY_FAIL';
    callbackStatus: string;
    reason: string;
    step: number;
    questionId: string;
    selectedOption: string;
    vendorRedirectUrl?: string;
  } | null>(null);
  const isTerminatingRef = useRef(false);

  // Track which status updates have already been applied
  const statusUpdatedRef = useRef<{
    screening: boolean;
    qualified: boolean;
  }>({
    screening: false,
    qualified: false,
  });

  const { surveyId } = useGetSurveyInfoFromQueryParams();
  const { trackAction, isLoading } = useTrackUserAction();
  const { mutateAsync: saveParticipantReply, isPending: isReplyLoading } =
    useSaveParticipantReply();

  const { data: questionsResponse, isLoading: isQuestionsLoading } =
    useGetQuestionsBySurvey(surveyId);

  const questions = useMemo(
    () => mapScreenerQuestionsToFlat(questionsResponse?.data ?? []),
    [questionsResponse],
  );

  const surveyLiveUrl = questionsResponse?.data?.[0]?.surveyLiveUrl;
  const surveyTestUrl = questionsResponse?.data?.[0]?.surveyTestUrl;

  const totalSteps = Math.max(questions.length, 1);
  const lastStepIndex = totalSteps - 1;

  const updateStatus = async (status: string): Promise<boolean> => {
    if (!sessionInfo?.sessionId) {
      console.warn(` No sessionId available to update status to ${status}`);
      return false;
    }

    try {
      console.log(`🔄 Updating status to ${status} for session:`, sessionInfo.sessionId);

      const response = await surveyApi.updateStatus({
        sessionId: sessionInfo.sessionId,
        status: status,
      });

      if (response?.success) {
        console.log(` Status updated to ${status} successfully`);
        return true;
      } else {
        console.error(` Failed to update status to ${status}:`, response);
        return false;
      }
    } catch (error) {
      console.error(` Error updating status to ${status}:`, error);
      return false;
    }
  };

  //  Update to SCREENING when entering screener
  useEffect(() => {
    const updateStatusToScreening = async () => {
      if (
        currentComponent === 'screener' &&
        sessionInfo?.sessionId &&
        !statusUpdatedRef.current.screening
      ) {
        const success = await updateStatus('SCREENING');
        if (success) {
          statusUpdatedRef.current.screening = true;
        }
      }
    };

    updateStatusToScreening();
  }, [currentComponent, sessionInfo]);

  //  Update to QUALIFIED when reaching last question and all answers are filled
  useEffect(() => {
    const updateStatusToQualified = async () => {
      if (
        currentComponent === 'screener' &&
        sessionInfo?.sessionId &&
        currentStep === lastStepIndex &&
        !statusUpdatedRef.current.qualified
      ) {
        const answeredCount = Object.keys(answers).length;
        if (answeredCount === totalSteps) {
          const success = await updateStatus('QUALIFIED');
          if (success) {
            statusUpdatedRef.current.qualified = true;
          }
        }
      }
    };

    updateStatusToQualified();
  }, [currentStep, lastStepIndex, answers, sessionInfo, currentComponent]);

  const normalizeAnswer = (value: ScreenerAnswer): Record<string, unknown> => {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return value as Record<string, unknown>;
    }
    if (Array.isArray(value)) {
      return { values: value };
    }
    return value === undefined || value === null ? {} : { value };
  };

  const checkTerminationForQuestion = async (
    step: number,
    answer: ScreenerAnswer,
  ): Promise<boolean> => {
    if (isTerminatingRef.current) return false;

    const currentQuestion = questions[step];
    if (!currentQuestion) return false;

    const result = TerminationService.checkQuestionTermination(currentQuestion, answer, step);

    if (result.shouldTerminate) {
      isTerminatingRef.current = true;

      const statusCode = result.statusCode;
      const callbackStatus =
        result.callbackStatus || TerminationService.getCallbackStatus(statusCode);

      await updateStatus(statusCode);

      let vendorRedirectUrl: string | undefined;
      let errorMessage: string | undefined;

      try {
        if (sessionInfo?.sessionId) {
          const redirectResponse = await participantApi.getVendorRedirect({
            sessionId: sessionInfo.sessionId,
            status: callbackStatus,
          });

          if (redirectResponse?.vendorUrl) {
            vendorRedirectUrl = redirectResponse.vendorUrl;
          } else {
            errorMessage = `No vendor ${callbackStatus} URL configured`;
          }
        }
      } catch (error) {
        errorMessage = error instanceof Error ? error.message : 'Failed to get vendor redirect URL';
      }

      setTerminationData({
        statusCode,
        callbackStatus,
        reason: result.reason || 'Terminated due to screening criteria',
        step: result.step || step,
        questionId: result.questionId || currentQuestion.id,
        selectedOption: result.selectedOption || '',
        vendorRedirectUrl,
      });

      trackAction({
        actionType: 'terminate_screening',
        metadata: {
          reason: result.reason,
          statusCode,
          callbackStatus,
          step,
          vendorRedirectUrl,
          error: errorMessage,
        },
      });

      if (vendorRedirectUrl) {
        setTimeout(() => {
          window.location.href = vendorRedirectUrl;
        }, 500);
        isTerminatingRef.current = false;
        return true;
      }

      setCurrentComponent('terminate');
      isTerminatingRef.current = false;
      return true;
    }

    return false;
  };

  const nextStep = async (currentAnswer?: ScreenerAnswer) => {
    try {
      const currentQuestion = questions[currentStep];
      const answer = currentAnswer !== undefined ? currentAnswer : answers[currentStep];

      //  Save reply – this will work if session is IN_PROGRESS, SCREENING, or QUALIFIED
      if (currentQuestion && sessionInfo?.participantUuid && sessionInfo?.sessionId && surveyId) {
        const payload: SaveParticipantReplyRequest = {
          sessionId: sessionInfo.sessionId,
          participantId: sessionInfo.participantUuid,
          surveyId,
          questionId: currentQuestion.id,
          answer: normalizeAnswer(answer),
          totalQuestions: totalSteps,
        };
        await saveParticipantReply(payload);
      }

      if (currentAnswer !== undefined) {
        setAnswers((prev) => ({ ...prev, [currentStep]: currentAnswer }));
      }

      const answerToCheck = currentAnswer !== undefined ? currentAnswer : answers[currentStep];
      const terminated = await checkTerminationForQuestion(currentStep, answerToCheck);
      if (terminated) return false;

      const newStep = Math.min(currentStep + 1, lastStepIndex);
      setCurrentStep(newStep);
      trackAction({ actionType: 'next_step', step: newStep });

      //  QUALIFIED is updated automatically by the useEffect above – no need to duplicate here

      return true;
    } catch (error) {
      console.error('Failed to save reply:', error);
      return false;
    }
  };

  const prevStep = () => {
    const newStep = Math.max(currentStep - 1, 0);
    setCurrentStep(newStep);
    trackAction({ actionType: 'prev_step', step: newStep });
  };

  const goToStep = (step: number) => {
    const newStep = Math.max(0, Math.min(step, lastStepIndex));
    setCurrentStep(newStep);
    trackAction({ actionType: 'go_to_step', step: newStep, metadata: { fromStep: currentStep } });
  };

  const isLastStep = currentStep === lastStepIndex;
  const isFirstStep = currentStep === 0;

  const setAnswer = (step: number, value: ScreenerAnswer) => {
    setAnswers((prev) => ({ ...prev, [step]: value }));
    trackAction({ actionType: 'set_answer', step, metadata: { value } });
  };

  //  Finish the screener. We intentionally do NOT update to REDIRECTED here —
  //  the session stays at QUALIFIED until the client survey sends its callback
  //  (COMPLETED / TERMINATED / QUOTA_FULL / SECURITY_FAIL).
  //  The backend finishScreening() call (from RedirectScreen) only saves
  //  client_redirect_url / client_redirect_back_url; it does not change status.
  const onFinish = async () => {
    trackAction({ actionType: 'finish_survey', step: currentStep, metadata: { answers } });
    setCurrentComponent('redirect');
  };

  const onComponentChange = (component: 'welcome' | 'screener' | 'redirect' | 'terminate') => {
    setCurrentComponent(component);
    trackAction({ actionType: 'change_component', metadata: { component } });

    if (component === 'welcome') {
      statusUpdatedRef.current = {
        screening: false,
        qualified: false,
      };
    }
  };

  const terminateScreening = async () => {
    try {
      if (sessionInfo?.sessionId) {
        await updateStatus('TERMINATED');

        const redirectResponse = await participantApi.getVendorRedirect({
          sessionId: sessionInfo.sessionId,
          status: 'terminate',
        });

        if (redirectResponse?.vendorUrl) {
          window.location.href = redirectResponse.vendorUrl;
          return;
        }
      }
      setCurrentComponent('terminate');
      trackAction({ actionType: 'terminate_screening' });
    } catch (error) {
      console.error('Termination failed:', error);
      setCurrentComponent('terminate');
    }
  };

  const value = {
    questions,
    isQuestionsLoading,
    currentStep,
    totalSteps,
    nextStep,
    prevStep,
    goToStep,
    isLastStep,
    isFirstStep,
    currentComponent,
    onComponentChange,
    sessionInfo,
    setSessionInfo,
    answers,
    setAnswers,
    setAnswer,
    onFinish,
    isTrackUserIsLoading: isLoading,
    isReplyLoading,
    isFinishing: false,
    surveyLiveUrl,
    surveyTestUrl,
    surveyId,
    terminateScreening,
    terminationData,
    setTerminationData,
    clientRedirectUrl: undefined,
  };

  return (
    <StepperContext.Provider value={value}>
      <Outlet />
    </StepperContext.Provider>
  );
};
