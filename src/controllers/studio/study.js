import { entry, notebook, countWords, path } from '../../models/studio/bookPath.js';
import { today } from '../../models/shared/date.js';
import {
  activeLesson,
  progress,
  restartLesson,
  submitGrammar,
} from '../../models/studio/grammar.js';
import { newBatch, checkWord } from '../../models/studio/batch.js';
import { screen, mark, choosePage } from '../../models/studio/state.js';
import { writing, checkLine, saveRevision, source } from '../../models/studio/writing.js';
import { passage, reader, gradeReading } from '../../models/studio/reading.js';
import { resolveSetId } from '../../models/practice/bank.js';
import { toast } from '../../views/shared/ui.js';
import { $ } from '../../views/shared/dom.js';
import { editWord } from '../vocabulary/collection.js';
import { practiceAction } from '../core/controller.js';
import { coach } from './quota.js';
export function step(index) {
  Object.assign(screen, { step: index, hints: 0, show: false, stage: 0 });
}
export async function writeAction(action, key) {
  const w = writing(),
    i = screen.step;
  switch (action) {
    case 'bookDone':
      if (!entry().done && countWords(entry().draft) < path[notebook().index][6])
        return toast('Lengkapi jumlah kata minimum dulu.');
      entry().done = !entry().done;
      break;
    case 'bookNext':
      notebook().index = Math.min(path.length - 1, notebook().index + 1);
      break;
    case 'step':
      step(+key);
      break;
    case 'topic':
      screen.write = +key;
      step(0);
      break;
    case 'example':
      screen.show = !screen.show;
      break;
    case 'hint':
      screen.hints = (screen.hints + 1) % 4;
      break;
    case 'stage':
      if (+key === 1) {
        if (Object.keys(w.checked).length !== 6) return toast('Periksa keenam kalimat dahulu.');
        const combined = w.lines.join(' ');
        if (!w.paragraph || w.paragraph === w.previous) w.paragraph = combined;
        else if (
          combined !== w.previous &&
          confirm('Gabungkan ulang? Teks paragraf yang belum disimpan akan diganti.')
        )
          w.paragraph = combined;
        w.previous = combined;
      }
      screen.stage = +key;
      break;
    case 'line':
      if (!w.lines[i].trim()) return toast('Tulis kalimat lo dulu.');
      w.checked[i] = checkLine(w.lines[i], i);
      if (Object.keys(w.checked).length === 3 || Object.keys(w.checked).length === 6)
        mark(9, null, 'Terjemahan · ' + Object.keys(w.checked).length + ' kalimat');
      break;
    case 'revision':
      if (!w.paragraph.trim()) return toast('Tulis paragrafnya dulu.');
      saveRevision(w);
      mark(9, null, 'Revisi paragraf');
      break;
    case 'rewrite':
      if (!confirm('Mulai tes ulang? Versi yang sudah disimpan tetap ada.')) return false;
      Object.assign(w, { lines: Array(6).fill(''), checked: {}, paragraph: '', ai: '' });
      step(0);
      break;
    case 'essay':
    case 'askW': {
      const essay = action === 'essay',
        paragraph = screen.stage;
      const before = essay ? w.essay : paragraph ? w.paragraph : w.lines[i];
      if (!before?.trim()) return toast('Isi teks dulu.');
      if (!essay && !paragraph && !w.checked[i]) w.checked[i] = checkLine(before, i);
      const prompt = essay
        ? 'Nilai dengan empat kriteria IELTS.'
        : paragraph
          ? 'Teks sumber · ' +
            source()
              .map((x) => x[0])
              .join(' ')
          : 'Terjemahan dari · ' + source()[i][0];
      const answer = await coach('writing', { text: prompt + '\n' + before });
      if (!answer) return false;
      if (essay && before === w.essay) w.essayAI = answer;
      if (!essay && paragraph && before === w.paragraph) w.ai = answer;
      if (!essay && !paragraph && w.checked[i]?.text === before) w.checked[i].ai = answer;
      break;
    }
  }
  return true;
}
export async function grammarAction(action, key) {
  const l = activeLesson(),
    p = progress(l.id);
  switch (action) {
    case 'scheduleG':
      p.due = today();
      toast('Masuk daftar Perlu diulang.');
      break;
    case 'lesson':
      screen.grammar = key;
      choosePage(10);
      break;
    case 'level':
    case 'restart':
      if (action === 'level' && p.stage === +key) return false;
      if (
        p.answers.length &&
        p.answers.length < 15 &&
        !confirm('Mulai set baru? Jawaban set yang sedang berjalan akan dihapus.')
      )
        return false;
      restartLesson(action === 'level' ? +key : p.stage);
      break;
    case 'answerG': {
      const value = key || $('#sGrammar')?.value.trim();
      if (!value) return toast('Masukkan jawaban dulu.');
      p.ai = '';
      submitGrammar(l, value);
      break;
    }
    case 'own':
      if (p.own.trim().split(/\s+/).length < 4)
        return toast('Lengkapi contoh dulu, minimal empat kata.');
      p.checked = true;
      break;
    case 'askG': {
      const last = p.answers.at(-1);
      p.ai =
        (await coach('grammar', {
          text: [l.name, l.rule, last?.sentence, last?.value, p.own].filter(Boolean).join('\n'),
        })) || p.ai;
      break;
    }
  }
  return true;
}
export function readAction(action, key) {
  const p = passage(),
    r = reader(),
    q = p.questions[r.i];
  switch (action) {
    case 'timed':
      practiceAction('pstart', resolveSetId(p.id));
      return false;
    case 'read': {
      const value = key || $('#sAnswer')?.value.trim();
      if (!value) return toast('Isi jawaban dulu.');
      const ok = gradeReading(q, value);
      r.answers[r.i] = { value, ok };
      const answers = Object.values(r.answers);
      mark(
        6,
        Math.round((answers.filter((a) => a.ok).length / answers.length) * 100),
        p.title + ' · ' + answers.length + ' soal',
      );
      break;
    }
    case 'question':
      r.i = +key;
      break;
    case 'readAgain':
      if (!confirm('Ulangi latihan ini? Riwayat dan penanda tetap tersedia.')) return false;
      r.answers = {};
      r.i = 0;
      break;
    case 'undo':
      r.evidence.pop();
      break;
    case 'highlight':
    case 'capture': {
      const selection = screen.quote;
      if (!selection || !p.passage.some(([, text]) => text.includes(selection)))
        return toast('Blok satu kata atau potongan kalimat dalam bacaan.');
      if (action === 'capture') {
        editWord(null, selection.slice(0, 100), p.title);
        return false;
      }
      if (r.evidence.length < 60 && !r.evidence.includes(selection)) r.evidence.push(selection);
      screen.quote = '';
      break;
    }
  }
  return true;
}
export async function batchAction(action) {
  switch (action) {
    case 'batch':
      newBatch();
      break;
    case 'wordNext':
      screen.wordAt++;
      screen.result = null;
      screen.wordAI = '';
      break;
    case 'skip':
    case 'guess': {
      const text = $('#sGuess').value.trim();
      if (!text && action === 'guess') return toast('Coba isi atau pilih Belum tahu.');
      checkWord(action === 'skip' ? '' : text);
      break;
    }
    case 'askV': {
      const card = screen.batch[screen.wordAt];
      const answer = await coach('vocabulary', { text: card.term + ' · ' + card.example });
      if (card === screen.batch?.[screen.wordAt]) screen.wordAI = answer;
      break;
    }
  }
  return true;
}
