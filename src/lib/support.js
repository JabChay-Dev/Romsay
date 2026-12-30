export const labels = {
  clinic: ['Organization', 'អង្គការ ឬគ្លីនិក'],
  person: ['Professional', 'អ្នកជំនាញ'],
  pp: ['Phnom Penh', 'ភ្នំពេញ'],
  remote: ['By phone', 'តាមទូរសព្ទ'],
  therapy: ['Counselling', 'ការប្រឹក្សា'],
  psychiatry: ['Psychiatry', 'ចិត្តវេជ្ជសាស្ត្រ'],
  family: ['Family therapy', 'ការព្យាបាលជាលក្ខណៈគ្រួសារ'],
  assessment: ['Assessment', 'ការវាយតម្លៃ'],
  kh: ['Khmer', 'ខ្មែរ'],
  en: ['English', 'អង់គ្លេស'],
  fr: ['French', 'បារាំង'],
};
const sombok = {
  type: 'person',
  phone: '077 566 110',
  email: 'info@sombokpsychology.com',
  languages: ['kh', 'en'],
  place: 'pp',
  checked: '2026-12-30',
  via: 'Sombok Psychology',
};
export const providers = [
  {
    name: 'TPO Treatment Center',
    type: 'clinic',
    phone: '016 222 597',
    url: 'https://tpocambodia.org/contact-us/',
    checked: '2026-12-30',
    place: 'pp',
    services: ['therapy', 'psychiatry', 'family'],
    languages: [],
    phoneService: 'therapy',
    info: [
      'Individual and group therapy, trauma support and psychiatric care. Phone counselling is also available. Daily 8 am–noon and 1–4 pm.',
      'ការប្រឹក្សាបុគ្គល និងក្រុម ការគាំទ្រផ្លូវចិត្ត និងសេវាចិត្តវេជ្ជសាស្ត្រ។ មានការប្រឹក្សាតាមទូរសព្ទ។ រាល់ថ្ងៃ ម៉ោង ៨–១២ និង ១–៤ រសៀល។',
    ],
  },
  {
    name: 'Optimistic Counselling',
    type: 'clinic',
    phone: '096 204 4227',
    email: 'optimisticcounselling@gmail.com',
    checked: '2026-12-30',
    url: 'https://www.optimisticcounselling.com/contact',
    place: 'pp',
    services: ['therapy', 'assessment', 'family'],
    languages: ['kh', 'en', 'fr'],
    info: [
      'Individual counselling, in-home family therapy and assessments for learning difficulties.',
      'ការប្រឹក្សាបុគ្គល ការព្យាបាលគ្រួសារនៅផ្ទះ និងការវាយតម្លៃការលំបាកក្នុងការសិក្សា។',
    ],
  },
  {
    ...sombok,
    name: 'Rada Chhorn',
    services: ['therapy', 'family'],
    url: 'https://www.sombokpsychology.com/our-team/rada',
    info: [
      'Senior psychologist working with children, adults, couples and families.',
      'អ្នកចិត្តវិទ្យាជាន់ខ្ពស់ដែលធ្វើការជាមួយកុមារ មនុស្សពេញវ័យ គូស្វាមីភរិយា និងគ្រួសារ។',
    ],
  },
  {
    ...sombok,
    name: 'Sinath Oeur',
    services: ['therapy'],
    url: 'https://www.sombokpsychology.com/our-team/sinath',
    info: [
      'Psychologist with experience supporting teenagers, young adults and women.',
      'អ្នកចិត្តវិទ្យាដែលមានបទពិសោធន៍ជួយយុវវ័យ យុវជន និងស្ត្រី។',
    ],
  },
];
const normalize = (s) =>
  s.normalize().toLowerCase().replaceAll('\u200b', '').trim();
export function matches(
  p,
  { query = '', type, service, place, language },
  now,
) {
  const age = now - Date.parse(p.checked + 'T00:00:00+07:00');
  if (!(age >= 0 && age < 90 * 86400000)) return false;
  if (
    (type && type !== p.type) ||
    (language && !p.languages.includes(language))
  )
    return false;
  if (
    place === 'remote' &&
    (!p.phoneService || (service && service !== p.phoneService))
  )
    return false;
  if (place && place !== 'remote' && place !== p.place) return false;
  if (service && !p.services.includes(service)) return false;
  const terms = [p.place, ...p.services, ...p.languages, p.type];
  if (p.phoneService) terms.push('remote');
  const content = normalize(
    [p.name, p.via, ...p.info, ...terms.flatMap((k) => labels[k])].join(' '),
  );
  return normalize(query)
    .split(/\s+/)
    .every((word) => content.includes(word));
}
