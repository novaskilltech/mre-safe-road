export const initSentry = () => {
  // Sentry est désactivé sur le web pour éviter les erreurs 'import.meta'
  console.log('Sentry (Web) : Initialisation ignorée.');
};

export const wrapSentry = (App: React.ComponentType) => App;
