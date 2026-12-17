'use client';
import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { api } from '@/lib/api';

export default function MathCaptcha({ value, onChange }) {
  const [challenge, setChallenge] = useState(null);

  const load = useCallback(async () => {
    const data = await api.get('/captcha');
    setChallenge(data);
    onChange({ token: data.token, answer: '' });
  }, [onChange]);

  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <label className="block text-sm mb-1">Solve: <b>{challenge?.question || '...'}</b> = ?</label>
      <div className="flex gap-2">
        <input
          type="number"
          value={value?.answer || ''}
          onChange={e => onChange({ token: challenge?.token, answer: e.target.value })}
          className="input"
          placeholder="Your answer"
          required
        />
        <button type="button" onClick={load} className="btn-outline !px-3" title="Refresh">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
