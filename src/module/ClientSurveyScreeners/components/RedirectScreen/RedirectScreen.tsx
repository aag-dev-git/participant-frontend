import { useEffect, useRef, useState } from 'react';
import Card from '../../../../components/common/Card';
import { useStepper } from '../../context/useStepper';
import { surveyApi, type FinishScreeningResponse } from '../../api/survey.api';

const REDIRECT_DELAY_SECONDS = 3;

const RedirectScreen = () => {
  const { surveyLiveUrl, surveyTestUrl, sessionInfo, clientRedirectUrl } = useStepper();

  const [secondsLeft, setSecondsLeft] = useState(REDIRECT_DELAY_SECONDS);
  const [backendRedirectUrl, setBackendRedirectUrl] = useState<string | undefined>();
  const [backendResolved, setBackendResolved] = useState(false);
  const finishCalledRef = useRef(false);

  const isDevelopment = import.meta.env.DEV;

  //  Call finishScreening once. This is what persists client_redirect_url
  //  and client_redirect_back_url on the transaction. It also returns the
  //  final URL with callbackUrl/redirectBackUrl baked in.
  useEffect(() => {
    const callFinishScreening = async () => {
      if (finishCalledRef.current) return;
      if (!sessionInfo?.sessionId) return;

      finishCalledRef.current = true;

      try {
        const response = await surveyApi.finishScreening({ sessionId: sessionInfo.sessionId });

        const direct = response as unknown as Partial<FinishScreeningResponse>;
        const url = response?.data?.redirectUrl ?? direct?.redirectUrl ?? undefined;

        if (url) {
          setBackendRedirectUrl(url);
          console.log(' finishScreening saved URLs and returned:', url);
        } else {
          console.warn(' finishScreening returned no redirectUrl:', response);
        }
      } catch (error) {
        console.error(' finishScreening failed — falling back to client-side URL', error);
      } finally {
        setBackendResolved(true);
      }
    };

    callFinishScreening();
  }, [sessionInfo?.sessionId]);

  //  Decide which URL to use.
  //  Priority: backend result > context > surveyTest/Live > fallback
  let redirectUrl =
    backendRedirectUrl || clientRedirectUrl || (isDevelopment ? surveyTestUrl : surveyLiveUrl);

  if (!redirectUrl) {
    const clientSurveyBaseUrl =
      import.meta.env.VITE_SURVEY_ADMIN_FRONTEND_URL || 'http://localhost:5173/client-survey';
    redirectUrl = clientSurveyBaseUrl;
    console.log(' Using client-survey fallback URL (no survey URL configured)');
  }

  //  Fallback path only — backend finishScreening already builds the final URL
  if (!backendRedirectUrl && redirectUrl && sessionInfo) {
    redirectUrl = redirectUrl.replace(/\{pid\}/gi, sessionInfo.participantUuid);
    redirectUrl = redirectUrl.replace(/<pid>/gi, sessionInfo.participantUuid);
    redirectUrl = redirectUrl.replace(/\{uid\}/gi, sessionInfo.participantUuid);
    redirectUrl = redirectUrl.replace(/<uid>/gi, sessionInfo.participantUuid);
    redirectUrl = redirectUrl.replace(/\{sid\}/gi, sessionInfo.sessionId);
    redirectUrl = redirectUrl.replace(/<sid>/gi, sessionInfo.sessionId);

    const isZampliaUrl = /zamplia/i.test(redirectUrl);

    if (isZampliaUrl) {
      try {
        const url = new URL(redirectUrl);
        if (sessionInfo.participantUuid) {
          url.searchParams.set('UID', sessionInfo.participantUuid);
        }
        if (sessionInfo.sessionId && !url.searchParams.has('sessionId')) {
          url.searchParams.set('sessionId', sessionInfo.sessionId);
        }
        redirectUrl = url.toString();
      } catch {
        // keep redirectUrl as-is if not a valid absolute URL
      }
    } else if (sessionInfo.sessionId) {
      const separator = redirectUrl.includes('?') ? '&' : '?';
      if (!redirectUrl.includes('sessionId=')) {
        redirectUrl = `${redirectUrl}${separator}sessionId=${sessionInfo.sessionId}`;
      }
      if (!redirectUrl.includes('sid=')) {
        redirectUrl = `${redirectUrl}&sid=${sessionInfo.sessionId}`;
      }
      if (!redirectUrl.includes('uid=') && sessionInfo.participantUuid) {
        redirectUrl = `${redirectUrl}&uid=${sessionInfo.participantUuid}`;
      }
      if (!redirectUrl.includes('surveyId=') && sessionInfo.surveyId) {
        redirectUrl = `${redirectUrl}&surveyId=${sessionInfo.surveyId}`;
      }
    }
  }

  console.log(' Redirect Debug:');
  console.log('  - backendRedirectUrl:', backendRedirectUrl);
  console.log('  - clientRedirectUrl (context):', clientRedirectUrl);
  console.log('  - surveyLiveUrl:', surveyLiveUrl);
  console.log('  - surveyTestUrl:', surveyTestUrl);
  console.log('  - Environment:', isDevelopment ? 'Development' : 'Production');
  console.log('  - Final URL:', redirectUrl);
  console.log('  - Session Info:', sessionInfo);

  //  Countdown — only start once the backend call has resolved
  useEffect(() => {
    if (!backendResolved) return;
    if (secondsLeft <= 0) {
      if (redirectUrl) {
        console.log(' Redirecting to:', redirectUrl);
        window.location.href = redirectUrl;
      }
      return;
    }

    const timer = setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [redirectUrl, secondsLeft, backendResolved]);

  if (!backendResolved) {
    return (
      <div className="flex w-full flex-col items-center justify-center px-4 py-8">
        <Card className="w-full max-w-md">
          <Card.Body>
            <div className="text-center">
              <div className="mb-4 h-10 w-10 animate-spin rounded-full border-[3px] border-gray-200 border-t-theme-purple-500 mx-auto dark:border-gray-700 dark:border-t-theme-purple-500" />
              <p className="text-sm text-gray-500 dark:text-gray-400">Preparing your session…</p>
            </div>
          </Card.Body>
        </Card>
      </div>
    );
  }

  if (!redirectUrl) {
    return (
      <div className="flex w-full flex-col items-center justify-center px-4 py-8">
        <Card className="w-full max-w-md">
          <Card.Body>
            <div className="text-center">
              <h1 className="text-xl font-bold text-red-600">No Redirect URL Available</h1>
              <p className="mt-2 text-gray-600">
                No redirect URL configured. Please add a survey URL.
              </p>
              <p className="mt-2 text-sm text-gray-500">Test URL: {surveyTestUrl || 'Not set'}</p>
              <p className="text-sm text-gray-500">Live URL: {surveyLiveUrl || 'Not set'}</p>
            </div>
          </Card.Body>
        </Card>
      </div>
    );
  }

  // return (
  //   <div className="flex w-full flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-10">
  //     <Card className="w-full max-w-md sm:max-w-lg md:max-w-xl">
  //       <Card.Body>
  //         <div className="flex flex-col items-center text-center py-2 sm:py-4 md:py-6">
  //           <div
  //             className="mb-4 h-10 w-10 animate-spin rounded-full border-[3px] border-gray-200 border-t-theme-purple-500 sm:mb-6 sm:h-12 sm:w-12 dark:border-gray-700 dark:border-t-theme-purple-500"
  //             role="status"
  //             aria-label="Redirecting"
  //           />
  //
  //           <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-theme-purple-500 sm:mb-3 sm:text-xs sm:tracking-widest">
  //             Transferring Session
  //           </p>
  //
  //           <h1 className="mb-2 max-w-[18rem] text-lg font-bold leading-snug text-gray-900 sm:mb-3 sm:max-w-md sm:text-xl md:max-w-lg md:text-2xl dark:text-white">
  //             Redirecting to our survey partner...
  //           </h1>
  //
  //           <p className="mb-6 max-w-[16rem] text-xs leading-relaxed text-gray-500 sm:mb-8 sm:max-w-sm sm:text-sm md:max-w-md md:text-base dark:text-gray-400">
  //             Please do not close this window. You will be returned to collect your incentive.
  //           </p>
  //
  //           <div className="mb-6 flex h-20 w-full max-w-[16rem] items-center justify-center rounded-xl border-2 border-dashed border-gray-200 sm:mb-8 sm:h-24 sm:max-w-xs sm:rounded-2xl md:h-28 md:max-w-sm dark:border-gray-700">
  //             <span className="px-4 text-xs text-gray-400 sm:text-sm dark:text-gray-500">
  //               Survey Partner Logo
  //             </span>
  //           </div>
  //
  //           <p className="mb-6 text-xs text-gray-500 sm:mb-8 sm:text-sm dark:text-gray-400">
  //             Auto-redirect in{' '}
  //             <span className="text-sm font-semibold text-theme-purple-500 sm:text-base">
  //               {secondsLeft}
  //             </span>{' '}
  //             {secondsLeft === 1 ? 'second' : 'seconds'}
  //           </p>
  //
  //           <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-3">
  //             <span className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-2 text-[11px] text-gray-500 sm:justify-start sm:py-1.5 sm:text-xs dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">
  //               <span className="h-2 w-2 shrink-0 rounded-full bg-success-500" aria-hidden />
  //               Secure HTTPS Transfer
  //             </span>
  //             <span className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-2 text-[11px] text-gray-500 sm:justify-start sm:py-1.5 sm:text-xs dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">
  //               <span className="h-2 w-2 shrink-0 rounded-full bg-theme-purple-500" aria-hidden />
  //               Session Token Active
  //             </span>
  //           </div>
  //         </div>
  //       </Card.Body>
  //     </Card>
  //   </div>
  // );

  return null;
};

export default RedirectScreen;
