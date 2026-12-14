import { useCallback, useEffect, useRef, useState } from 'react';
import { errorMessage } from '../services/api';

// useFetch(() => service.call(), [deps]) -> { data, pagination, loading, error, reload }
export default function useFetch(fn, deps = [], { enabled = true } = {}) {
  const [state, setState] = useState({ data: null, pagination: null, loading: enabled, error: null });
  const fnRef = useRef(fn);
  fnRef.current = fn;

  const run = useCallback((silent = false) => {
    let cancelled = false;
    if (!silent) setState((s) => ({ ...s, loading: true, error: null }));
    fnRef.current()
      .then((res) => !cancelled && setState({ data: res.data, pagination: res.pagination || null, loading: false, error: null }))
      .catch((err) => !cancelled && setState((s) => ({ ...s, loading: false, error: errorMessage(err) })));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => (enabled ? run() : undefined), [enabled, run, ...deps]); // eslint-disable-line react-hooks/exhaustive-deps
  return { ...state, reload: run };
}
