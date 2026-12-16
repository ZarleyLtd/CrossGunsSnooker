/**
 * CrossGuns Snooker's settings for the shared feedback report button (assets/js/components/feedback-report.js,
 * synced from cursor-sites-shared/feedback/; never edit that copy). Loaded after player-session.js and
 * api-client.js, and before feedback-report.js. Spec: cursor-sites-shared/feedback/FEEDBACK_REPORT.md.
 * Server: supabase/functions/crossguns-api/feedback.ts. Look: assets/css/feedback.css.
 *
 * Reporters are player accounts marked admin. The Admin Mode PIN is not an account and can't report.
 */
var FeedbackReportConfig = {
  cachePrefix: 'crossguns-shell-',
  /** Fired by PlayerSession after connect, sign-out and the whoAmI check on page load. */
  accountEvent: 'crossguns-player-session-changed',
  libUrl: 'assets/js/vendor/modern-screenshot.js',
  logoPng: 'assets/icons/jpLogo-white-rotated-2000.png',
  /** Admin accounts only. Keep in step with mayReport() in supabase/functions/crossguns-api/feedback.ts. */
  canReport: function () {
    if (typeof PlayerSession === 'undefined' || !PlayerSession.isSignedIn()) return false;
    var account = PlayerSession.account();
    return !!(account && account.isAdmin);
  },
  submit: function (payload) {
    return ApiClient.post('submitFeedback', payload);
  },
  /** The Reports page. */
  reportsUrl: function () {
    return 'feedback.html';
  },
  /** The dialog uses the site's dialog card, inputs and buttons (style.css), finished in feedback.css. */
  ui: {
    card: 'feedback-dialog__card',
    head: 'crossguns-fb__head',
    title: 'admin-unlock-dialog__title crossguns-fb__title',
    aside: 'crossguns-fb__aside',
    body: 'crossguns-fb__body',
    hint: 'crossguns-fb__hint',
    error: 'crossguns-fb__error',
    actions: 'admin-unlock-dialog__actions crossguns-fb__actions',
    field: 'crossguns-fb__field',
    label: 'crossguns-fb__label',
    input: 'admin-unlock-dialog__input crossguns-fb__input',
    button: 'btn crossguns-fb__btn',
    primary: 'crossguns-fb__btn--primary',
    quiet: 'crossguns-fb__btn--quiet',
    small: 'crossguns-fb__btn--small'
  }
};
