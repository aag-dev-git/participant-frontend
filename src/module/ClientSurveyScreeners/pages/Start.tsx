import WelcomeScreen from '../components/WelcomeScreen/WelcomeScreen';
import { useStepper } from '../context/useStepper';
import Screener from '../components/Screener/Screener';
import RedirectScreen from '../components/RedirectScreen/RedirectScreen';
import TerminatePage from '../../../components/participant/TerminatePage';
import { ThemeToggleButton } from '../../../components/common/ThemeToggleButton';
import { participantApi } from '../api/participant.api';
import { TerminationService } from '../services/terminationService';

const Start = () => {
  const { currentComponent, sessionInfo, terminationData } = useStepper();

  const handleTerminateClose = async () => {
    // 1. Cached vendor URL from terminationData
    if (terminationData?.vendorRedirectUrl) {
      window.location.href = terminationData.vendorRedirectUrl;
      return;
    }

    // 2. Retry fetching (and persisting) from the backend
    if (sessionInfo?.sessionId) {
      const callbackStatus =
        terminationData?.callbackStatus ||
        TerminationService.getCallbackStatus(terminationData?.statusCode ?? 'TERMINATED');

      try {
        const data = await participantApi.getVendorRedirect({
          sessionId: sessionInfo.sessionId,
          status: callbackStatus,
        });
        if (data?.vendorUrl) {
          window.location.href = data.vendorUrl;
          return;
        }
      } catch (error) {
        console.error('Failed to fetch vendor redirect on close', error);
      }
    }

    // 3. Last resort
    window.close();
    window.location.href = '/';
  };

  const surveyId = sessionInfo?.participantUuid || 'Unknown';

  return (
    <div className="flex flex-col items-center justify-center min-h-screen relative bg-gray-50 dark:bg-gray-950">
      <div className="absolute sm:top-4 z-10 sm:right-4 top-2 right-2">
        <ThemeToggleButton />
      </div>

      {currentComponent === 'welcome' && <WelcomeScreen />}
      {currentComponent === 'screener' && <Screener />}

      {currentComponent === 'redirect' && <RedirectScreen />}

      {currentComponent === 'terminate' && sessionInfo && (
        <TerminatePage
          sessionId={sessionInfo.sessionId}
          surveyId={surveyId}
          participantId={sessionInfo.participantUuid || 'Unknown'}
          onClose={() => {
            void handleTerminateClose();
          }}
        />
      )}
    </div>
  );
};

export default Start;
