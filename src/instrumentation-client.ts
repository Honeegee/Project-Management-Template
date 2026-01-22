// This file configures the initialization of Sentry on the client.
// The added config here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/
import * as Sentry from '@sentry/nextjs';

if (!process.env.NEXT_PUBLIC_SENTRY_DISABLED) {
  const isDev = process.env.NODE_ENV === 'development';

  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

    // Disable Replay in development (very memory-heavy)
    integrations: isDev ? [] : [Sentry.replayIntegration()],

    // Adds request headers and IP for users, for more info visit
    sendDefaultPii: true,

    // Lower sample rate in development to reduce overhead
    tracesSampleRate: isDev ? 0.1 : 1,

    // Disable session replays in development
    replaysSessionSampleRate: isDev ? 0 : 0.1,

    // Define how likely Replay events are sampled when an error occurs.
    replaysOnErrorSampleRate: isDev ? 0 : 1.0,

    // Setting this option to true will print useful information to the console while you're setting up Sentry.
    debug: false
  });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
