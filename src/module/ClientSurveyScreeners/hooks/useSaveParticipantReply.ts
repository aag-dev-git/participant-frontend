import { useMutation } from '@tanstack/react-query';
import { surveyApi } from '../api/survey.api';
import type { SaveParticipantReplyRequest } from '../types';

type SaveParticipantReplyResponseData = Awaited<ReturnType<typeof surveyApi.saveParticipantReply>>;

const useSaveParticipantReply = () => {
  return useMutation<SaveParticipantReplyResponseData, Error, SaveParticipantReplyRequest>({
    mutationFn: surveyApi.saveParticipantReply,
  });
};

export default useSaveParticipantReply;
