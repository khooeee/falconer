import type { ModelAnswer } from './modelAnswer.ts';
import type { RunRequest } from './runRequest.ts';
import type { StartProblem } from './startProblem.ts';

const NO_PICTURES = /image[ _-]?(input|url)|mmproj|multimodal|content must be a string|support\w*\W+(\w+\W+){0,3}(image|vision)|(image|vision)\w*\W+(\w+\W+){0,3}(not|un)\W?support/i;
const NO_SERVER = /refused|connection attempts failed|nodename|name or service|name resolution|unreachable|no route/i;

/** What would stop a run with this model, in plain words. Null when it saw the test picture. */
export function modelProblem(answer: ModelAnswer, request: Pick<RunRequest, 'model' | 'serverUrl'>): StartProblem | null {
  const { shown, seen, error } = answer;
  if (error) return { message: errorMessage(error, request), detail: error };
  if (!seen) {
    return { message: 'The model answered, but did not use the tool it was given. It needs tools to move the robot.', detail: null };
  }
  if (seen.join() === shown.join()) return null;
  return {
    message: `The model may not see pictures. The test picture was ${shown.join(' and ')}, and it said ${seen.join(' and ')}.`,
    detail: null,
  };
}

function errorMessage(error: string, { model, serverUrl }: Pick<RunRequest, 'model' | 'serverUrl'>): string {
  // A model's own name can contain words such as "vision".
  const words = error.replaceAll(model, '');
  const status = /HTTP (\d{3})/.exec(words)?.[1];
  if (/no API key found/i.test(words)) return 'There is no API key for this model. Add it to the .env file in ~/falconer, then try again.';
  if (status === '401' || status === '403') return 'The API key was not accepted.';
  if (NO_PICTURES.test(words)) {
    return serverUrl
      ? 'This model cannot see pictures, so it cannot drive the robot. Start your server with the model’s vision file (mmproj), or pick a model that accepts images.'
      : 'This model cannot see pictures, so it cannot drive the robot. Pick one that accepts images.';
  }
  if (status === '404') return `The server does not know the model ${model}.`;
  if (!status && /timed out|timeout/i.test(words)) return 'The model took too long to answer the test picture.';
  if (!status && NO_SERVER.test(words)) {
    return serverUrl ? `Nothing answered at ${serverUrl}. Is the server running?` : 'Falconer could not reach the model’s provider. Check your internet connection.';
  }
  return 'The model did not answer the test picture.';
}
