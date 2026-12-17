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
// Until googleUrl and at least one review are provided, the section renders
// nothing and adds no structured data.
export const reviewsData = {
  googleUrl: '',
  reviews: [],
};

export default reviewsData;
