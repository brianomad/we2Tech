// Approved public reviews for on-site display.
//
// To enable the section:
// 1. Set googleUrl to the public Google Business Profile share/review link.
// 2. Add 3-5 reviews that the client has approved for republication.
//    Do not fabricate names, ratings, dates or review text.
//
// Each review shape:
// { name: 'First name or initials', rating: 5, text: '...', date: '2026-12-01' }
//
// Dates are omitted here because Google only shows relative ages
// ("3 years ago", "2 years ago"). Do not guess an exact date.
// Review text is kept in the reviewer's original language; do not
// translate a review and present the translation as the review itself.
export const reviewsData = {
  googleUrl: 'https://maps.app.goo.gl/wXp7nY4eehW1LuKb9',
  reviews: [
    {
      name: 'Kevin Lee',
      rating: 5,
      text: 'Good services and helpful for my all project requirements.',
    },
    {
      name: 'Naomi Tang',
      rating: 5,
      text: 'helpful and friendly staff',
    },
    {
      name: 'justin lau',
      rating: 5,
      text: 'Useful and helpful information!',
    },
    {
      name: 'Carol Lee',
      rating: 5,
      text: 'Good, good and very good!',
    },
  ],
};

export default reviewsData;
