import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Button from '../../../../components/ui/button/Button';
import TurnstileWidget from '../../../../components/common/TurnstileWidget';
import { ArrowRightIcon } from '../../../../icons';
import { useStepper } from '../../context/useStepper';
import { useGetSurveyInfoFromQueryParams } from '../../hooks/useGetSurveyInfoFromQueryParams';
import useTrackInitialLanding from '../../hooks/useTrackInitialLanding';
import { TerminationService } from '../../services/terminationService';
import { participantApi } from '../../api/participant.api';
import { surveyApi } from '../../api/survey.api';

const CAPTCHA_SETTINGS_QUERY_KEY = ['participant', 'captcha-settings'];

const WelcomeScreen = () => {
  const { onComponentChange, setSessionInfo, sessionInfo, setTerminationData } = useStepper();
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [creationError, setCreationError] = useState('');
  const [isPreparingSession, setIsPreparingSession] = useState(false);
  const creatingRef = useRef(false);
  const queryClient = useQueryClient();
  const { data: captchaSettings, isLoading: isLoadingCaptchaSettings } = useQuery({
    queryKey: CAPTCHA_SETTINGS_QUERY_KEY,
    queryFn: participantApi.getCaptchaSettings,
  });
  const captchaEnabled = captchaSettings?.isCaptchaEnabled ?? true;
  const {
    surveyId,
    vendorId,
    studyVariableName,
    variable2,
    variable2Value,
    variable3,
    variable3Value,
    entryUrl,
    isValid,
  } = useGetSurveyInfoFromQueryParams();
  const { isPending: isCreatingSession, createParticipantTransaction } = useTrackInitialLanding({
    onSuccess: async (response) => {
      if (response?.participantUuid && response?.sessionId) {
        setSessionInfo({
          participantUuid: response.participantUuid,
          sessionId: response.sessionId,
          surveyId,
          vendorUid: variable2Value,
        });
      }

      setTurnstileToken('');
      setTurnstileResetKey((current) => current + 1);

      if (response?.surveyStatus === 'TERMINATED' && response.sessionId) {
        const callbackStatus = TerminationService.getCallbackStatus('TERMINATED');
        let vendorRedirectUrl: string | undefined;

        try {
          const redirectResponse = await participantApi.getVendorRedirect({
            sessionId: response.sessionId,
            status: callbackStatus,
          });
          vendorRedirectUrl = redirectResponse?.vendorUrl;
        } catch (error) {
          console.error('Failed to fetch vendor redirect URL for country terminate', error);
        }

        setTerminationData({
          statusCode: 'TERMINATED',
          callbackStatus,
          reason: 'Your location is not eligible for this survey.',
          step: 0,
          questionId: '',
          selectedOption: '',
          vendorRedirectUrl,
        });

        onComponentChange('terminate');

        if (vendorRedirectUrl) {
          setTimeout(() => {
            window.location.href = vendorRedirectUrl;
          }, 500);
        }
      }
    },
  });

  const handleStart = async () => {
    if (sessionInfo?.sessionId) {
      onComponentChange('screener');
      return;
    }

    if (creatingRef.current) return;

    creatingRef.current = true;
    setIsPreparingSession(true);
    setCreationError('');

    try {
      const currentSettings = await queryClient.fetchQuery({
        queryKey: CAPTCHA_SETTINGS_QUERY_KEY,
        queryFn: participantApi.getCaptchaSettings,
        staleTime: 0,
      });

      if (currentSettings.isCaptchaEnabled && !turnstileToken) return;

      // The survey <-> vendor row must exist before the transaction reads its vendor CPI,
      // so register first. A failure here never blocks the participant.
      await surveyApi
        .registerVendorEntry(surveyId, vendorId, entryUrl)
        .catch((error) => console.warn('Vendor entry registration failed:', error));

      await createParticipantTransaction({
        surveyId,
        vendorId,
        studyVariableName,
        variable2Name: variable2,
        variable3Name: variable3,
        variable1Value: surveyId,
        variable2Value,
        variable3Value,
        entryUrl,
        uid: variable2Value,
        turnstileToken: currentSettings.isCaptchaEnabled ? turnstileToken : undefined,
      });
    } catch (error) {
      console.error('Failed to create participant session', error);
      setTurnstileToken('');
      setTurnstileResetKey((current) => current + 1);
      setCreationError(
        'We could not start the survey. Please complete the security check and try again.',
      );
    } finally {
      creatingRef.current = false;
      setIsPreparingSession(false);
    }
  };

  if (!isValid || !surveyId || !vendorId) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center">
        <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-xl border border-red-200 dark:border-red-800 max-w-md">
          <h2 className="text-xl font-semibold text-red-600 dark:text-red-400 mb-2">
            Invalid Survey Link
          </h2>
          <p className="text-gray-600 dark:text-gray-300 text-sm">
            This survey link appears to be invalid or incomplete. Please use the link provided by
            the vendor.
          </p>
          <div className="mt-4 text-xs text-gray-500 dark:text-gray-400">
            <p>
              Missing parameters: {!surveyId && 'surveyId '}
              {!vendorId && 'vendorId '}
              {!variable2 && 'variable2'}
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={() => (window.location.href = '/')}>
          Go to Home
        </Button>
      </div>
    );
  }

  const hasSession = Boolean(sessionInfo?.participantUuid && sessionInfo?.sessionId);
  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY ?? '';
  const buttonDisabled =
    isCreatingSession ||
    isPreparingSession ||
    isLoadingCaptchaSettings ||
    (!hasSession && captchaEnabled && !turnstileToken);

  return (
    <div>
      <div className="flex flex-col items-center gap-8">
        <img src="/images/brand/brand-01.svg" alt="Brand Logo" className="w-32 h-32" />
        <h1 className="font-semibold text-gray-800 dark:text-white text-2xl text-center sm:text-3xl">
          Welcome to the Brand Perception Survey
        </h1>
        {!hasSession && captchaEnabled && (
          <TurnstileWidget
            siteKey={siteKey}
            resetKey={turnstileResetKey}
            onToken={(token) => {
              setTurnstileToken(token);
              setCreationError('');
            }}
            onTokenInvalid={() => setTurnstileToken('')}
          />
        )}
        {creationError && (
          <p className="text-sm text-red-600 dark:text-red-400" role="alert">
            {creationError}
          </p>
        )}
        <Button
          variant="cta"
          size="lg"
          className="!rounded-2xl"
          onClick={() => void handleStart()}
          disabled={buttonDisabled}
          loading={isCreatingSession || isPreparingSession}
        >
          {isPreparingSession
            ? 'Checking security...'
            : isCreatingSession
              ? 'Creating session...'
              : hasSession
                ? 'Start Survey'
                : captchaEnabled
                  ? 'Verify and Start'
                  : 'Start Survey'}
          <ArrowRightIcon className="text-xl" />
        </Button>
        {!hasSession && captchaEnabled && !turnstileToken && (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Complete the security check before starting.
          </p>
        )}
        {isLoadingCaptchaSettings && (
          <p className="text-xs text-gray-500 dark:text-gray-400">Loading security settings...</p>
        )}
      </div>
      <div className="flex gap-1 absolute bottom-6 right-6 text-sm">
        <a
          href="#"
          className="text-gray-500 dark:text-gray-200 hover:text-gray-700 dark:hover:text-gray-300 underline"
        >
          Terms & Conditions
        </a>
        <span className="text-gray-500 dark:text-gray-200"> and </span>
        <a
          href="#"
          className="text-gray-500 dark:text-gray-200 hover:text-gray-700 dark:hover:text-gray-300 underline"
        >
          Privacy Policy
        </a>
      </div>
    </div>
  );
};

export default WelcomeScreen;
