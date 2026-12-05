import { Route, Routes } from 'react-router';
import Start from './pages/Start';
import { StepperProvider } from './context/StepperContext.tsx';

const ClientSurveyScreeners = () => {
  return (
    <Routes>
      <Route element={<StepperProvider />}>
        <Route index path="/" element={<Start />} />
      </Route>
    </Routes>
  );
};

export default ClientSurveyScreeners;
