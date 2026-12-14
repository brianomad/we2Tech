import raw from './events.json';

export function localizedEvent(event, locale) {
  const title = event.title || {};
  const summary = event.summary || {};
  return {
    ...event,
    title: title[locale] || title.en || '',
    summary: summary[locale] || summary.en || '',
  };
}

export function upcomingEvents(list = raw, now = new Date()) {
  const time = now.getTime();
  return list
    .filter((event) => {
      const end = Date.parse(event.end || event.start);
      return Number.isNaN(end) ? false : end >= time;
    })
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
}

export default raw;
