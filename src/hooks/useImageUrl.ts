import { useEffect, useState } from 'react';
import { getImageUrl } from '../services/portfolio';

export function useImageUrl(path: string | null) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    setUrl(null);
    setError(false);
    if (!path) return () => { active = false; };

    void getImageUrl(path).then((imageUrl) => {
      if (active) setUrl(imageUrl);
    }).catch((reason: unknown) => {
      if (active) {
        console.error('Unable to load portfolio image:', reason);
        setError(true);
      }
    });
    return () => { active = false; };
  }, [path]);

  return { url, error };
}
