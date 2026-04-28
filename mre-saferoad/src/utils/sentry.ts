import * as Sentry from '@sentry/react-native';

export const initSentry = () => {
  Sentry.init({
    dsn: 'https://placeholder@sentry.io/mre-saferoad',
    debug: __DEV__,
    tracesSampleRate: 1.0,
    _experiments: {
      profilesSampleRate: 1.0,
    },
  });
};

export const wrapSentry = (App: React.ComponentType) => Sentry.wrap(App);
