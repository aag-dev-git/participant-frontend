import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router';
import Button from '../components/ui/button/Button';

const API_BASE = import.meta.env.VITE_PARTICIPANT_BACKEND_URL || 'http://localhost:1177/api';

const ClientSurveySimulator = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('sessionId');
  const surveyId = searchParams.get('surveyId') || 'S100';
  const respondentId = searchParams.get('respondentId') || 'P001';
  const [loading, setLoading] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(sessionId);
  const [vendorUrl, setVendorUrl] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string>('');

  useEffect(() => {
    if (sessionId) {
      setCurrentSessionId(sessionId);
    }
  }, [sessionId]);

  // Helper function for logging
  const logStatus = (message: string) => {
    console.log(`[Simulator] ${new Date().toLocaleTimeString()}: ${message}`);
  };

  // Get vendor URL (for demo/display)
  const getVendorUrl = async (status: string) => {
    if (!currentSessionId) {
      logStatus(' No session ID available!');
      return null;
    }

    setLoading(true);
    setSelectedStatus(status);
    logStatus(` Fetching vendor URL for: ${status}`);

    try {
      const response = await fetch(
        `${API_BASE}/participant/vendor-redirect?sessionId=${currentSessionId}&status=${status}`,
      );
      const data = await response.json();

      if (data.vendorUrl) {
        logStatus(`Got vendor URL: ${data.vendorUrl}`);
        setVendorUrl(data.vendorUrl);
        return data.vendorUrl;
      } else {
        logStatus(` No vendor URL found for status: ${status}`);
        return null;
      }
    } catch (error) {
      logStatus(` Error: ${error}`);
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Send callback (redirects to vendor)
  const sendCallback = (status: string) => {
    if (!currentSessionId) {
      logStatus(' No session ID available!');
      return;
    }

    setLoading(true);
    logStatus(` Sending callback: ${status}`);

    const callbackUrl = `${API_BASE}/callback/${status}?sessionId=${currentSessionId}&surveyId=${surveyId}&respondentId=${respondentId}`;
    logStatus(` Redirecting to: ${callbackUrl}`);

    window.location.href = callbackUrl;
  };

  // Direct vendor redirect (without callback)
  const goToVendor = async (status: string) => {
    const url = await getVendorUrl(status);
    if (url) {
      logStatus(` Redirecting to vendor: ${url}`);
      window.location.href = url;
    }
  };

  if (!currentSessionId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <h1 className="text-2xl font-bold text-red-600 dark:text-red-400">Missing Session ID</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            No sessionId found in the URL. Please ensure you arrive via the redirect page.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
            URL format: /client-survey?sessionId=xxx&surveyId=xxx
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 max-w-2xl w-full space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Survey Simulator</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Session ID: <span className="font-mono text-xs">{currentSessionId}</span>
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Survey ID: <span className="font-mono text-xs">{surveyId}</span>
          </p>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
            Simulate client survey callback:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Complete */}
            <div className="border border-green-200 dark:border-green-800 rounded-lg p-4">
              <h3 className="text-green-600 dark:text-green-400 font-semibold text-sm">Complete</h3>
              <div className="flex flex-wrap gap-2 mt-2">
                <Button
                  variant="cta"
                  size="sm"
                  onClick={() => sendCallback('complete')}
                  disabled={loading}
                >
                  Callback
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => goToVendor('complete')}
                  disabled={loading}
                >
                  Go Vendor
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => getVendorUrl('complete')}
                  disabled={loading}
                >
                  Get URL
                </Button>
              </div>
            </div>

            {/* Terminate */}
            <div className="border border-orange-200 dark:border-orange-800 rounded-lg p-4">
              <h3 className="text-orange-600 dark:text-orange-400 font-semibold text-sm">
                Terminate
              </h3>
              <div className="flex flex-wrap gap-2 mt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => sendCallback('terminate')}
                  disabled={loading}
                >
                  Callback
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => goToVendor('terminate')}
                  disabled={loading}
                >
                  Go Vendor
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => getVendorUrl('terminate')}
                  disabled={loading}
                >
                  Get URL
                </Button>
              </div>
            </div>

            {/* Overquota */}
            <div className="border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
              <h3 className="text-yellow-600 dark:text-yellow-400 font-semibold text-sm">
                Overquota
              </h3>
              <div className="flex flex-wrap gap-2 mt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => sendCallback('overquota')}
                  disabled={loading}
                >
                  Callback
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => goToVendor('overquota')}
                  disabled={loading}
                >
                  Go Vendor
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => getVendorUrl('overquota')}
                  disabled={loading}
                >
                  Get URL
                </Button>
              </div>
            </div>

            {/* Security */}
            <div className="border border-red-200 dark:border-red-800 rounded-lg p-4">
              <h3 className="text-red-600 dark:text-red-400 font-semibold text-sm">Security</h3>
              <div className="flex flex-wrap gap-2 mt-2">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => sendCallback('security')}
                  disabled={loading}
                >
                  Callback
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => goToVendor('security')}
                  disabled={loading}
                >
                  Go Vendor
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => getVendorUrl('security')}
                  disabled={loading}
                >
                  Get URL
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Vendor URL */}
        {vendorUrl && (
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
              Vendor URL for <span className="font-bold text-blue-600">{selectedStatus}</span>:
            </p>
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 break-all border border-blue-200 dark:border-blue-800">
              <p className="text-sm text-blue-600 dark:text-blue-400 font-mono break-all">
                {vendorUrl}
              </p>
            </div>
            <button
              onClick={() => {
                if (vendorUrl) window.location.href = vendorUrl;
              }}
              className="mt-2 text-xs text-blue-600 dark:text-blue-400 underline hover:no-underline"
            >
              Click to go to this URL
            </button>
          </div>
        )}

        <div className="text-xs text-gray-400 dark:text-gray-500 text-center border-t border-gray-200 dark:border-gray-700 pt-4">
          <p className="font-medium text-gray-500 dark:text-gray-400">How to use:</p>
          <ul className="mt-1 space-y-1">
            <li>
              🔵 <span className="text-blue-600">Callback</span> - Sends callback to backend
              (updates status, redirects to vendor)
            </li>
            <li>
              🟢 <span className="text-green-600">Go Vendor</span> - Redirects directly to vendor
              URL
            </li>
            <li>
              🟡 <span className="text-yellow-600">Get URL</span> - Shows vendor URL without
              redirecting
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ClientSurveySimulator;
