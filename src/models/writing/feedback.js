import { tokenize } from '../listening/compare.js';
import { normalizeTerm } from '../vocabulary/catalog.js';
import { cues } from './prompts.js';

function checkSentence(d, i) {
  const line = d.lines[i].trim(),
    cue = cues[d.cue][0];
  const notes = [],
    test = (re, msg) => {
      if (re.test(line)) notes.push(msg);
    };
  if (/^[a-z]/.test(line)) notes.push('Awali dengan huruf kapital.');
  if (!/[.!?][”"']?$/.test(line)) notes.push('Tambahkan tanda baca di akhir kalimat.');
  test(/\bi\b/, 'Kata ganti orang pertama selalu ditulis “I”.');
  test(
    /\b(?:they|we|you|children|students|people|parents|teachers)\s+(?:is|was|has|does)\b/i,
    'Cek kesesuaian subjek dan verb. Gunakan “children are”, “students were”, “they have”, atau “we do”.',
  );
  test(
    /\b(?:she|he|it|a student|the teacher|screen time)\s+(?:are|were|have|do|use|spend|need|cause|affect|teach|play|watch|learn|increase|decrease|like|work)\b/i,
    'Cek subjek tunggal. Untuk simple present, misalnya “she teaches”, “screen time affects”, atau “it has”.',
  );
  test(
    /\b(?:I|you|we|they|children|students|parents) (?:uses|spends|needs|causes|affects|teaches|plays|watches|learns|likes|works)\b/i,
    'Gunakan bentuk dasar setelah subjek ini. Contohnya “children spend time”, bukan “children spends time”.',
  );
  test(
    /\b(?:I am|I'm|they are|we are|she is|he is) (teach|work|study|play|use|learn|spend)\b/i,
    'Untuk rutinitas pakai “I teach”. Untuk aktivitas yang sedang berlangsung pakai “I am teaching”.',
  );
  test(
    /\b(?:can|could|should|must|will|may|might|does not|did not|doesn't|didn't) (?:uses|used|spends|spent|leads|has|is|are|becomes|helps|affects|improves|causes|needs|reduces|increases|teaches|works)\b/i,
    'Setelah modal, does not, atau did not, pakai verb dasar. Contohnya “can reduce” dan “did not spend”.',
  );
  test(
    /\b(?:good|skilled) (?:in|on|for) (?:teach|explain|learn|cod|speak|writ)ing\b/i,
    'Untuk kemampuan, gunakan good at + verb-ing. Contohnya “good at explaining ideas”.',
  );
  test(
    /\b(?:good at|interested in|by|instead of) (?:teach|use|explain|learn|play|watch|spend)\b/i,
    'Cek bentuk setelah preposisi. Jika diikuti tindakan, gunakan verb-ing, misalnya “by limiting screen time”.',
  );
  test(
    /\b(?:childrens|childs)\b/i,
    'Bentuk jamak child adalah children. Untuk kepemilikan, tulis “children’s screen time”.',
  );
  test(
    /\b(?:informations|evidences|advices|equipments|many information|many research)\b/i,
    'Cek uncountable noun. Contohnya “some information”, “a piece of advice”, atau “several studies”.',
  );
  test(
    /\b(?:more better|more easier|more higher|more lower)\b/i,
    'Pakai satu penanda perbandingan, misalnya “better” atau “higher”.',
  );
  test(
    /\b(?:although|even though)\b.*\bbut\b/i,
    'Kalau klausa pertama sudah memakai although, sambungkan klausa utama tanpa but.',
  );
  test(
    /\bbecause\b.*[,]\s*so\b/i,
    'Pilih because untuk alasan atau so untuk akibat. Coba “They stayed home because it rained.”',
  );
  test(/\bdespite of\b/i, 'Pilih “despite” atau “in spite of”. Contohnya “despite the cost”.');
  test(
    /\bdespite (?:we|they|it|she|he|i)\b/i,
    'Gunakan despite + noun atau verb-ing. Kalau ingin subjek dan verb lengkap, pakai although.',
  );
  test(
    /\bbecause of (?:they|we|she|he|i|it)\b/i,
    'Pakai because sebelum klausa lengkap. Because of biasanya diikuti frasa benda.',
  );
  test(
    /\b(?:a|an) steady decline of (?:screen time|usage|attendance)\b/i,
    'Gunakan “a steady decline in screen time”. Pakai “of” untuk besaran, misalnya “a decline of ten minutes”.',
  );
  if (/^(because|although|unless|if|while|whereas)\b/i.test(line) && !line.includes(','))
    notes.push(
      'Pastikan ada klausa utama setelah klausa pembuka. Pisahkan keduanya dengan koma, misalnya “Although costs rose, demand remained stable.”',
    );
  if (i === 1) {
    const parts = (' ' + tokenize(line).join(' ') + ' ').split(' ' + cue + ' ');
    if (parts.length < 2)
      notes.push('Tambahkan pola “' + cue + '”. Contoh struktur · ' + cues[d.cue][2]);
    else if (!parts[1].trim()) notes.push('Lengkapi ide setelah “' + cue + '”.');
  }
  if (i && normalizeTerm(d.lines[i - 1]) === normalizeTerm(line))
    notes.push('Versi ini sama dengan sebelumnya. Tambahkan satu detail yang mendukung ide utama.');
  if (i === 2) {
    test(
      /\b(?:a lot of|lots of|stuff|things|very good|very bad|kids|nowadays)\b/i,
      'Perjelas bahasa akademik. Misalnya, ganti “kids” dengan “children” atau “things” dengan objek spesifik.',
    );
    if (tokenize(line).length < 8)
      notes.push(
        'Coba perjelas konteks, misalnya “among primary school students” atau “after school”.',
      );
    if (
      !(' ' + tokenize(d.lines.join(' ')).join(' ') + ' ').includes(
        ' ' + tokenize(d.term).join(' ') + ' ',
      )
    )
      notes.push('Frasa “' + d.term + '” belum muncul persis. Pakai sekali di salah satu versi.');
  }
  return notes;
}

export { checkSentence };
