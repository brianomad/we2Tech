// Team/author data for the /team page and named blog bylines.
//
// Add one object per person you want to publish:
// {
//   slug: 'brian',
//   name: 'Brian',
//   role: { en: 'Founder', zh: '創辦人', 'zh-cn': '创始人' },
//   bio: { en: '...', zh: '...', 'zh-cn': '...' },
//   photo: '/images/team/brian.jpg',
//   linkedIn: 'https://www.linkedin.com/in/...',
// }
//
// Do not add names, photos or bios without the person's consent. Until at
// least one member is added, /team renders a noindex placeholder and blog
// posts keep the generic "we2Tech team" byline.
import teamJson from './team.json';

export const teamMembers = teamJson;

export function getTeamMember(slug) {
  return teamMembers.find((member) => member.slug === slug);
}

export default teamMembers;
