import type { RunRequest } from '../../../shared/runRequest';

interface ModelFieldsProps {
  model: string;
  serverUrl: string;
  onChange: (patch: Partial<RunRequest>) => void;
}

export function ModelFields({ model, serverUrl, onChange }: ModelFieldsProps) {
  return (
    <div className="fields">
      <label>
        Model
        <input required value={model} placeholder="anthropic/claude-opus-5-5" onChange={(event) => onChange({ model: event.target.value })} />
        <small>The provider, then the model. It must accept images, so Falconer shows it a test picture before the run. Its API key is read from your shell, or from a <code>.env</code> file in <code>~/falconer</code>.</small>
      </label>
      <label>
        Server address (optional)
        <input type="url" value={serverUrl} placeholder="http://127.0.0.1:8080/v1" onChange={(event) => onChange({ serverUrl: event.target.value })} />
        <small>For a model on your own computer, with an OpenAI-compatible server.</small>
      </label>
    </div>
  );
}
