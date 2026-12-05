import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import ClientSurveyScreeners from './module/ClientSurveyScreeners/routes';
import ResultScreen from './components/participant/ResultScreen';
import ClientSurveySimulator from './pages/ClientSurveySimulator';

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/start" replace />} />
          <Route path="/start/*" element={<ClientSurveyScreeners />} />
          <Route path="/result" element={<ResultScreen />} />
          <Route path="/client-survey" element={<ClientSurveySimulator />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
