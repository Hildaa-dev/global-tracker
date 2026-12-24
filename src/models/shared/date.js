const dateKey = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');

const parseDate = (s) => new Date(s + 'T12:00:00');

const shift = (s, days) => {
  const d = parseDate(s);
  d.setDate(d.getDate() + days);
  return dateKey(d);
};

const monday = () => {
  const d = new Date();
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return dateKey(d);
};

function range(k) {
  const a = parseDate(k),
    b = parseDate(shift(k, 6)),
    f = (d) =>
      d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
      });
  return f(a) + ' – ' + f(b) + ' ' + b.getFullYear();
}

const today = () => dateKey(new Date());

export { dateKey, monday, parseDate, range, shift, today };
