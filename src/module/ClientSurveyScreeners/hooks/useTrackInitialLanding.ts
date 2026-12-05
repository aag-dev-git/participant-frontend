import { useCallback } from 'react';
import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { surveyApi } from '../api/survey.api';
import { CreateParticipantTransactionRequest } from '../types';

type CreateParticipantTransactionResponseData = Awaited<
  ReturnType<typeof surveyApi.createParticipantTransaction>
>;

const trackedLandingKeys = new Set<string>();

const getLandingKey = ({ surveyId, vendorId }: CreateParticipantTransactionRequest) =>
  `${surveyId}:${vendorId}`;

const useTrackInitialLanding = (
  options?: UseMutationOptions<
    CreateParticipantTransactionResponseData,
    Error,
    CreateParticipantTransactionRequest
  >,
) => {
  const mutation = useMutation<
    CreateParticipantTransactionResponseData,
    Error,
    CreateParticipantTransactionRequest
  >({
    mutationFn: surveyApi.createParticipantTransaction,
    ...options,
  });

  const trackInitialLandingOnce = useCallback(
    (params: CreateParticipantTransactionRequest) => {
      const key = getLandingKey(params);
      if (trackedLandingKeys.has(key)) return;

      trackedLandingKeys.add(key);

      console.log(' Tracking initial landing with (flat payload):', {
        surveyId: params.surveyId,
        vendorId: params.vendorId,
        studyVariableName: params.studyVariableName,
        variable2Name: params.variable2Name,
        variable2Value: params.variable2Value,
        variable3Name: params.variable3Name,
        variable3Value: params.variable3Value,
        variable1Value: params.variable1Value,
        entryUrl: params.entryUrl,
        uid: params.uid,
      });

      mutation.mutate(params);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mutation.mutate],
  );

  return {
    ...mutation,
    trackInitialLandingOnce,
  };
};

export default useTrackInitialLanding;
