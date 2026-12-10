import { useCallback } from 'react';
import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { surveyApi } from '../api/survey.api';
import { CreateParticipantTransactionRequest } from '../types';

type CreateParticipantTransactionResponseData = Awaited<
  ReturnType<typeof surveyApi.createParticipantTransaction>
>;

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

  const createParticipantTransaction = useCallback(
    (params: CreateParticipantTransactionRequest) => mutation.mutateAsync(params),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mutation.mutateAsync],
  );

  return {
    ...mutation,
    createParticipantTransaction,
  };
};

export default useTrackInitialLanding;
