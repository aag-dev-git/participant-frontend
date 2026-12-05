import { useQuery } from '@tanstack/react-query';
import { surveyApi } from '../api/survey.api';
import { ScreenerQuestionsResponse } from '../types';

export const useGetQuestionsBySurvey = (surveyId: string | null) => {
  return useQuery({
    queryKey: ['questionsBySurvey', surveyId],
    queryFn: () => surveyApi.getQuestionsBySurvey(surveyId!),
    enabled: !!surveyId,
  });
};

export type { ScreenerQuestionsResponse };
