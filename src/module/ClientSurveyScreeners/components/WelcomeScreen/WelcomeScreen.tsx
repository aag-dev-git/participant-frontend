import { useEffect, useRef } from 'react';
import Button from '../../../../components/ui/button/Button';
import { ArrowRightIcon } from '../../../../icons';
import { useStepper } from '../../context/useStepper';
import { useGetSurveyInfoFromQueryParams } from '../../hooks/useGetSurveyInfoFromQueryParams';
import useTrackInitialLanding from '../../hooks/useTrackInitialLanding';
import { TerminationService } from '../../services/terminationService';
import { participantApi } from '../../api/participant.api';

const WelcomeScreen = () => {
  const { onComponentChange, setSessionInfo, sessionInfo, setTerminationData } = useStepper();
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
  const hasTrackedRef = useRef(false);
  const { trackInitialLandingOnce } = useTrackInitialLanding({
    onSuccess: async (response) => {
      if (response?.participantUuid && response?.sessionId) {
        setSessionInfo({
          participantUuid: response.participantUuid,
          sessionId: response.sessionId,
          surveyId,
          vendorUid: variable2Value,
        });
      }

      // Country mismatch → terminate at landing
      if (response?.surveyStatus === 'TERMINATED' && response.sessionId) {
        const callbackStatus = TerminationService.getCallbackStatus('TERMINATED');
        let vendorRedirectUrl: string | undefined;

        try {
          //  This call hits the backend, which resolves the vendor URL
          //  AND persists it into participant_transactions.vendor_redirect_url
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

  useEffect(() => {
    if (hasTrackedRef.current) return;
    if (sessionInfo?.participantUuid || sessionInfo?.sessionId) return;
    if (!isValid || !surveyId || !vendorId || !variable2 || !variable2Value) return;

    hasTrackedRef.current = true;

    console.log(' Tracking initial landing (flat payload):', {
      surveyId,
      vendorId,
      studyVariableName,
      variable2Name: variable2,
      variable3Name: variable3,
      variable1Value: surveyId,
      variable2Value,
      variable3Value,
      entryUrl,
    });

    trackInitialLandingOnce({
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
    });
  }, [
    sessionInfo?.participantUuid,
    sessionInfo?.sessionId,
    surveyId,
    vendorId,
    studyVariableName,
    variable2,
    variable2Value,
    variable3,
    variable3Value,
    entryUrl,
    isValid,
    trackInitialLandingOnce,
  ]);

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

  const buttonDisabled = !sessionInfo?.participantUuid || !sessionInfo?.sessionId;

  return (
    <div>
      <div className="flex flex-col items-center gap-8">
        <img src="/images/brand/brand-01.svg" alt="Brand Logo" className="w-32 h-32" />
        <h1 className="font-semibold text-gray-800 dark:text-white text-2xl text-center sm:text-3xl">
          Welcome to the Brand Perception Survey
        </h1>
        <Button
          variant="cta"
          size="lg"
          className="!rounded-2xl"
          onClick={() => onComponentChange('screener')}
          disabled={buttonDisabled}
        >
          Start Survey
          <ArrowRightIcon className="text-xl" />
        </Button>
        {buttonDisabled && (
          <p className="text-xs text-gray-500 dark:text-gray-400">Loading session...</p>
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
