import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  participantApi,
  SessionInfo,
} from '../../module/ClientSurveyScreeners/api/participant.api';
import CompletePage from './CompletePage';
import TerminatePage from './TerminatePage';
import QuotaFullPage from './QuotaFullPage';
import SecurityFailPage from './SecurityFailPage';

type ResultStatus = 'complete' | 'terminate' | 'quotafull' | 'securityfail';

const ResultScreen: React.FC = () => {
  const [searchParams] = useSearchParams();
  const status = (searchParams.get('status') as ResultStatus) || 'complete';
  const sessionId = searchParams.get('sessionId') || '';
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    if (!sessionId) {
      setLoading(false);
      return;
    }
    participantApi
      .getSession(sessionId)
      .then(setSession)
      .catch(() => setSession(null))
      .finally(() => setLoading(false));
  }, [sessionId]);

  const handleRedirect = async () => {
    setRedirecting(true);
    try {
      const data = await participantApi.getVendorRedirect({
        sessionId,
        status: status === 'securityfail' ? 'security' : status,
      });
      if (data?.vendorUrl) {
        window.location.href = data.vendorUrl;
      } else {
        window.location.href = '/';
      }
    } catch {
      window.location.href = '/';
    }
  };

  const handleClose = () => {
    window.close();
    window.location.href = '/';
  };

  const handleContactSupport = () => {
    window.location.href = 'mailto:support@yourpanel.com?subject=Security%20Flag';
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="inline-block h-12 w-12 rounded-full border-4 border-gray-200 border-t-theme-purple-500 animate-spin"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400 animate-pulse-slow">Loading...</p>
        </div>
      </div>
    );
  }

  const surveyId = session?.surveyId || 'ZP-4471';
  const participantId = session?.participantId || 'PID8821';
  const completedAt = session?.completedAt
    ? new Date(session.completedAt).toLocaleString('en-US', { timeZone: 'UTC', hour12: false })
    : new Date().toLocaleString('en-US', { timeZone: 'UTC', hour12: false });
  const reference = session?.id ? `SEC-${session.id.slice(-5)}` : 'SEC-88213';

  switch (status) {
    case 'complete':
      return (
        <CompletePage
          sessionId={sessionId}
          surveyId={surveyId}
          participantId={participantId}
          completedAt={completedAt}
          onRedirect={handleRedirect}
          loading={redirecting}
        />
      );
    case 'terminate':
      return (
        <TerminatePage
          sessionId={sessionId}
          surveyId={surveyId}
          participantId={participantId}
          onClose={handleClose}
        />
      );
    case 'quotafull':
      return (
        <QuotaFullPage
          sessionId={sessionId}
          surveyId={surveyId}
          participantId={participantId}
          onRedirect={handleRedirect}
          loading={redirecting}
        />
      );
    case 'securityfail':
      return (
        <SecurityFailPage
          sessionId={sessionId}
          surveyId={surveyId}
          participantId={participantId}
          reference={reference}
          onContactSupport={handleContactSupport}
        />
      );
    default:
      return (
        <CompletePage
          sessionId={sessionId}
          surveyId={surveyId}
          participantId={participantId}
          completedAt={completedAt}
          onRedirect={handleRedirect}
          loading={redirecting}
        />
      );
  }
};

export default ResultScreen;
