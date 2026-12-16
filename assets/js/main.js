// Main Entry Point & Page Router
// Determines which page module to initialize based on DOM elements

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(function () {});
}

if (window.ContextualHelp && typeof window.ContextualHelp.init === 'function') {
  window.ContextualHelp.init();
}

document.addEventListener('DOMContentLoaded', function() {
  // Initialize image loading
  if (typeof ImageLoader !== 'undefined') {
    ImageLoader.init();
  }

  // Shared current-competition context (public pages)
  if (typeof CurrentCompetition !== 'undefined') {
    CurrentCompetition.init().catch(function (err) {
      console.error('CurrentCompetition init failed:', err);
    });
  }
  if (typeof NavCompetition !== 'undefined') {
    NavCompetition.init();
  }
  
  // Admin pages (require Admin Mode for actions)
  if (document.getElementById('adminFixturesRoot') && typeof AdminFixturesPage !== 'undefined') {
    AdminFixturesPage.init();
  }
  if (document.getElementById('adminBulkFixturesRoot') && typeof AdminBulkFixturesPage !== 'undefined') {
    AdminBulkFixturesPage.init();
  }
  if (document.getElementById('adminPlayersRoot') && typeof AdminPlayersPage !== 'undefined') {
    AdminPlayersPage.init();
  }
  if (document.getElementById('adminAccountsRoot') && typeof AdminAccountsPage !== 'undefined') {
    AdminAccountsPage.init();
  }
  // Reports (feedback.html): needs a signed-in account, not Admin Mode
  if (document.getElementById('feedbackRoot') && typeof FeedbackPage !== 'undefined') {
    FeedbackPage.init();
  }
  if (document.getElementById('adminBulkPlayersRoot') && typeof AdminBulkPlayersPage !== 'undefined') {
    AdminBulkPlayersPage.init();
  }
  if (document.getElementById('adminPlayerRoot') && typeof AdminPlayerPage !== 'undefined') {
    AdminPlayerPage.init();
  }
  if (document.getElementById('adminCompetitionsRoot') && typeof AdminCompetitionsPage !== 'undefined') {
    AdminCompetitionsPage.init();
  }
  if (document.getElementById('adminLeagueSeasonsRoot') && typeof AdminLeagueSeasonsPage !== 'undefined') {
    AdminLeagueSeasonsPage.init();
  }
  if (document.getElementById('adminSeasonRoot') && typeof AdminSeasonPage !== 'undefined') {
    AdminSeasonPage.init();
  }

  // Home page — swipeable competition cards
  if (document.getElementById('home-carousel') && typeof IndexPage !== 'undefined') {
    IndexPage.init();
  }

  // Fixtures page
  if (document.getElementById('fixtures-list')) {
    FixturesPage.init();
  }

  // Results page
  if (document.getElementById('results-list')) {
    ResultsPage.init();
  }

  // Leagues page (dynamic group standings)
  if (document.getElementById('leagues-standings-root')) {
    LeaguesPage.init();
  }

  // Knockout bracket page (legacy redirect page)
  if (document.getElementById('knockout-bracket') && typeof KnockoutPage !== 'undefined') {
    KnockoutPage.init();
  }

  // Handicaps page
  if (document.getElementById('handicaps')) {
    HandicapsPage.init();
  }

  // Top Breaks page
  if (document.getElementById('breaks-output')) {
    TopBreaksPage.init();
  }

  // Rules page (expandable sections)
  if (document.querySelector('.rules-page') && typeof RulesPage !== 'undefined') {
    RulesPage.init();
  }

  // Under development page
  if (document.getElementById('under-development-root')) {
    UnderDevelopmentPage.init();
  }
});
