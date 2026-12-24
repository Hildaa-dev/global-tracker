import { practiceState } from './resources.js';
import { shift } from '../shared/date.js';

const mocks = [
  'IELTS Academic · official samples',
  'British Council · Academic practice tests',
  'Cambridge IELTS Academic · buku milik lo',
  'IDP IELTS · practice tests',
  'Lainnya',
];

const formats = ['Sectional (1–2 skill)', 'Full Academic (4 skill)'];

function mockData(k) {
  return practiceState().weeklyMocks?.[k] || {};
}

function mockDefault(k) {
  return {
    date: shift(k, 6),
    format: k === '2027-01-04' || k >= '2027-03-01' ? formats[1] : formats[0],
    source: mocks[1],
    status: 'Direncanakan',
    duration: '',
    set: '',
    l: '',
    r: '',
    w: '',
    s: '',
    notes: '',
    next: '',
    ...mockData(k),
  };
}

export { formats, mockDefault, mocks };
