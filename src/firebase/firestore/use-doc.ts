import { useEffect, useState } from "react";
import type { DocumentReference, DocumentData } from "firebase/firestore";
import { onSnapshot } from "firebase/firestore";

export function useDoc<T = any>(docRef: DocumentReference<DocumentData> | null) {
  const [data, setData] = useState<T | undefined>(undefined);
  const [loading, setLoading] = useState<boolean>(!!docRef);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!docRef) {
      setData(undefined);
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    const unsub = onSnapshot(
      docRef,
      (snap) => {
        setLoading(false);
        if (snap.exists()) {
          setData({ ...(snap.data() as T), id: snap.id } as T);
        } else {
          setData(undefined);
        }
      },
      (err) => {
        setLoading(false);
        setError(err);
        console.error("useDoc snapshot error:", err);
      }
    );
    return () => unsub();
  }, [docRef]);

  return { data, loading, error };
}