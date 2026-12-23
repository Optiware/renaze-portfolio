import { lazy, Suspense, useCallback, useEffect, useState } from 'react';

const Monde = lazy(() => import('./pages/Monde'));
const Classique = lazy(() => import('./pages/Classique'));

function webglDisponible() {
  try {
    return Boolean(document.createElement('canvas').getContext('webgl2'));
  } catch {
    return false;
  }
}

const App = () => {
  // #classique dans l'adresse ouvre directement la version simple.
  const [classique, setClassique] = useState(
    () => window.location.hash === '#classique' || !webglDisponible(),
  );

  useEffect(() => {
    const adresse = window.location.pathname + window.location.search + (classique ? '#classique' : '');
    window.history.replaceState(null, '', adresse);
    window.scrollTo(0, 0);
  }, [classique]);

  const versClassique = useCallback(() => setClassique(true), []);

  return (
    <Suspense fallback={<div className="fixed inset-0 bg-[#1b1440]" />}>
      {classique ? <Classique onPlanete={() => setClassique(false)} /> : <Monde onClassique={versClassique} />}
    </Suspense>
  );
};

export default App;
