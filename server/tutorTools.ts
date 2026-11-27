import { normalizeVi } from './psychologyKnowledgeBase.ts';

export interface TutorMemoryItem {
  id: string;
  topic: string;
  subject: string;
  summary: string;
  weaknesses: string[];
  goalsOrExams: string[];
  nextSteps: string[];
  severity: 'low' | 'moderate' | 'high';
  occurrences: number;
  createdAt: string;
  updatedAt: string;
}

export function ensureTutorMemoryArray(db: any): TutorMemoryItem[] {
  if (!db || typeof db !== 'object') return [];
  if (!Array.isArray(db.tutorMemory)) {
    db.tutorMemory = [];
  }
  return db.tutorMemory;
}

export function readTutorMemories(db: any, keyword?: string): TutorMemoryItem[] {
  const all = ensureTutorMemoryArray(db);
  const cleanKw = normalizeVi(keyword || '');
  const sorted = [...all].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
  if (!cleanKw) return sorted.slice(0, 20);

  return sorted.filter((m) => {
    const blob = normalizeVi(
      `${m.topic} ${m.subject} ${m.summary} ${(m.weaknesses || []).join(' ')} ${(m.goalsOrExams || []).join(' ')} ${(m.nextSteps || []).join(' ')}`
    );
    return blob.includes(cleanKw);
  });
}

export function upsertTutorMemory(
  db: any,
  input: {
    topic: string;
    subject?: string;
    summary: string;
    weaknesses?: string[];
    goalsOrExams?: string[];
    nextSteps?: string[];
    severity?: 'low' | 'moderate' | 'high';
  }
): { item: TutorMemoryItem; action: 'created' | 'updated' } {
  const list = ensureTutorMemoryArray(db);
  const nowIso = new Date().toISOString();
  const normTopic = normalizeVi(input.topic);
  const normSummary = normalizeVi(input.summary);

  const existingIndex = list.findIndex((m) => {
    const existingNormTopic = normalizeVi(m.topic);
    if (!existingNormTopic || !normTopic) return false;
    if (existingNormTopic === normTopic) return true;
    if (existingNormTopic.includes(normTopic) || normTopic.includes(existingNormTopic)) return true;
    const aTokens = existingNormTopic.split(' ').filter((w) => w.length >= 2);
    const bTokens = normTopic.split(' ').filter((w) => w.length >= 2);
    if (aTokens.length > 0 && bTokens.length > 0) {
      const common = aTokens.filter((t) => bTokens.includes(t)).length;
      if (common / Math.max(aTokens.length, bTokens.length) >= 0.65) return true;
    }
    return false;
  });

  const cleanWeaknesses = Array.from(
    new Set((input.weaknesses || []).map((e) => String(e).trim()).filter(Boolean))
  ).slice(0, 8);
  const cleanGoals = Array.from(
    new Set((input.goalsOrExams || []).map((t) => String(t).trim()).filter(Boolean))
  ).slice(0, 6);
  const cleanSteps = Array.from(
    new Set((input.nextSteps || []).map((s) => String(s).trim()).filter(Boolean))
  ).slice(0, 6);

  if (existingIndex >= 0) {
    const prev = list[existingIndex];
    const shouldAppendSummary =
      input.summary &&
      normalizeVi(prev.summary) !== normSummary &&
      !normalizeVi(prev.summary).includes(normSummary);

    const updated: TutorMemoryItem = {
      ...prev,
      topic: input.topic.trim() || prev.topic,
      subject: (input.subject || prev.subject || 'Toán học').trim(),
      summary: shouldAppendSummary
        ? `${prev.summary} | Cập nhật mới: ${input.summary.trim()}`.slice(0, 520)
        : prev.summary,
      weaknesses: Array.from(new Set([...(prev.weaknesses || []), ...cleanWeaknesses])).slice(0, 8),
      goalsOrExams: Array.from(new Set([...(prev.goalsOrExams || []), ...cleanGoals])).slice(0, 6),
      nextSteps: Array.from(new Set([...(prev.nextSteps || []), ...cleanSteps])).slice(0, 6),
      severity:
        input.severity === 'high' || prev.severity === 'high'
          ? 'high'
          : input.severity || prev.severity || 'moderate',
      occurrences: (Number(prev.occurrences) || 1) + 1,
      updatedAt: nowIso,
    };
    list[existingIndex] = updated;
    return { item: updated, action: 'updated' };
  }

  const created: TutorMemoryItem = {
    id: `tmem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    topic: input.topic.trim(),
    subject: (input.subject || 'Toán học').trim(),
    summary: input.summary.trim(),
    weaknesses: cleanWeaknesses,
    goalsOrExams: cleanGoals,
    nextSteps: cleanSteps,
    severity: input.severity || 'moderate',
    occurrences: 1,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  list.unshift(created);
  if (list.length > 40) {
    db.tutorMemory = list.slice(0, 40);
  }
  return { item: created, action: 'created' };
}

export function deleteTutorMemory(db: any, id: string): boolean {
  const list = ensureTutorMemoryArray(db);
  const before = list.length;
  db.tutorMemory = list.filter((m) => m.id !== id);
  return db.tutorMemory.length < before;
}

export function clearTutorMemories(db: any): number {
  const list = ensureTutorMemoryArray(db);
  const count = list.length;
  db.tutorMemory = [];
  return count;
}

// ---------- Safe Deterministic Math Evaluator (Recursive Descent Parser) ----------

function factorial(n: number): number {
  if (!Number.isFinite(n) || n < 0 || Math.floor(n) !== n) {
    throw new Error('Giai thừa n! chỉ áp dụng cho số nguyên không âm.');
  }
  if (n > 170) throw new Error('Giá trị giai thừa quá lớn (n <= 170).');
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function nCr(n: number, k: number): number {
  if (
    !Number.isFinite(n) ||
    !Number.isFinite(k) ||
    Math.floor(n) !== n ||
    Math.floor(k) !== k ||
    n < 0 ||
    k < 0 ||
    k > n
  ) {
    throw new Error(`Tổ hợp C(${n}, ${k}) yêu cầu số nguyên 0 <= k <= n.`);
  }
  const kk = Math.min(k, n - k);
  let res = 1;
  for (let i = 1; i <= kk; i++) {
    res = (res * (n - kk + i)) / i;
  }
  return Math.round(res);
}

function nPr(n: number, k: number): number {
  if (
    !Number.isFinite(n) ||
    !Number.isFinite(k) ||
    Math.floor(n) !== n ||
    Math.floor(k) !== k ||
    n < 0 ||
    k < 0 ||
    k > n
  ) {
    throw new Error(`Chỉnh hợp A(${n}, ${k}) yêu cầu số nguyên 0 <= k <= n.`);
  }
  let res = 1;
  for (let i = 0; i < k; i++) {
    res *= n - i;
  }
  return res;
}

type Token =
  | { type: 'num'; value: number }
  | { type: 'id'; value: string }
  | { type: 'op'; value: string }
  | { type: 'lparen' }
  | { type: 'rparen' }
  | { type: 'comma' };

function tokenizeMath(expr: string): Token[] {
  const cleaned = expr
    .replace(/×|·/g, '*')
    .replace(/÷|:/g, '/')
    .replace(/−|–/g, '-')
    .replace(/π/g, 'pi')
    .replace(/√/g, 'sqrt')
    .replace(/\*\*/g, '^')
    .trim();

  const tokens: Token[] = [];
  let i = 0;
  while (i < cleaned.length) {
    const ch = cleaned[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      while (i < cleaned.length && /[0-9.]/.test(cleaned[i])) {
        numStr += cleaned[i++];
      }
      // Scientific notation e.g. 1e-5
      if ((cleaned[i] === 'e' || cleaned[i] === 'E') && /[+-0-9]/.test(cleaned[i + 1] || '')) {
        numStr += cleaned[i++];
        if (cleaned[i] === '+' || cleaned[i] === '-') numStr += cleaned[i++];
        while (i < cleaned.length && /[0-9]/.test(cleaned[i])) {
          numStr += cleaned[i++];
        }
      }
      const val = Number(numStr);
      if (!Number.isFinite(val)) throw new Error(`Số không hợp lệ: ${numStr}`);
      tokens.push({ type: 'num', value: val });
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      let idStr = '';
      while (i < cleaned.length && /[a-zA-Z0-9_]/.test(cleaned[i])) {
        idStr += cleaned[i++];
      }
      tokens.push({ type: 'id', value: idStr });
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }
    if (ch === ',') {
      tokens.push({ type: 'comma' });
      i++;
      continue;
    }
    if ('+-*/^%!'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    throw new Error(`Ký tự không được hỗ trợ trong biểu thức: "${ch}"`);
  }

  // Insert implicit multiplication: e.g. 2pi, 2(3+4), (2)(3), 3sqrt(2)
  const withImplicit: Token[] = [];
  for (let idx = 0; idx < tokens.length; idx++) {
    const cur = tokens[idx];
    const prev = withImplicit[withImplicit.length - 1];
    if (prev) {
      const prevEndsValue =
        prev.type === 'num' ||
        prev.type === 'rparen' ||
        (prev.type === 'op' && prev.value === '!') ||
        (prev.type === 'id' && ['pi', 'e', 'PI', 'E'].includes(prev.value));
      const curStartsValue =
        cur.type === 'num' || cur.type === 'lparen' || cur.type === 'id';
      if (prevEndsValue && curStartsValue) {
        withImplicit.push({ type: 'op', value: '*' });
      }
    }
    withImplicit.push(cur);
  }
  return withImplicit;
}

function parseAndEval(tokens: Token[]): number {
  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const parseExpression = (): number => parseAddSub();

  const parseAddSub = (): number => {
    let val = parseMulDiv();
    while (peek()?.type === 'op' && (peek() as any).value in { '+': 1, '-': 1 }) {
      const op = (consume() as any).value;
      const right = parseMulDiv();
      val = op === '+' ? val + right : val - right;
    }
    return val;
  };

  const parseMulDiv = (): number => {
    let val = parseUnary();
    while (peek()?.type === 'op' && ['*', '/', '%'].includes((peek() as any).value)) {
      const op = (consume() as any).value;
      const right = parseUnary();
      if (op === '*') val *= right;
      else if (op === '/') {
        if (right === 0) throw new Error('Lỗi chia cho 0.');
        val /= right;
      } else {
        if (right === 0) throw new Error('Lỗi chia lấy dư cho 0.');
        val %= right;
      }
    }
    return val;
  };

  const parseUnary = (): number => {
    if (peek()?.type === 'op' && ((peek() as any).value === '-' || (peek() as any).value === '+')) {
      const op = (consume() as any).value;
      const right = parseUnary();
      return op === '-' ? -right : right;
    }
    return parsePower();
  };

  const parsePower = (): number => {
    const base = parsePostfix();
    if (peek()?.type === 'op' && (peek() as any).value === '^') {
      consume();
      const exp = parseUnary();
      return Math.pow(base, exp);
    }
    return base;
  };

  const parsePostfix = (): number => {
    let val = parsePrimary();
    while (peek()?.type === 'op' && (peek() as any).value === '!') {
      consume();
      val = factorial(val);
    }
    return val;
  };

  const parsePrimary = (): number => {
    const t = peek();
    if (!t) throw new Error('Biểu thức kết thúc đột ngột.');

    if (t.type === 'num') {
      consume();
      return t.value;
    }

    if (t.type === 'lparen') {
      consume();
      const val = parseExpression();
      if (peek()?.type !== 'rparen') throw new Error('Thiếu dấu ngoặc đóng ")".');
      consume();
      return val;
    }

    if (t.type === 'id') {
      consume();
      const name = t.value;
      const lower = name.toLowerCase();

      if (peek()?.type === 'lparen') {
        consume();
        const args: number[] = [];
        if (peek()?.type !== 'rparen') {
          args.push(parseExpression());
          while (peek()?.type === 'comma') {
            consume();
            args.push(parseExpression());
          }
        }
        if (peek()?.type !== 'rparen') throw new Error(`Thiếu dấu ")" sau hàm ${name}.`);
        consume();

        switch (lower) {
          case 'sqrt':
            if (args.length !== 1 || args[0] < 0) throw new Error('sqrt(x) yêu cầu 1 tham số x >= 0.');
            return Math.sqrt(args[0]);
          case 'cbrt':
            if (args.length !== 1) throw new Error('cbrt(x) yêu cầu 1 tham số.');
            return Math.cbrt(args[0]);
          case 'abs':
            if (args.length !== 1) throw new Error('abs(x) yêu cầu 1 tham số.');
            return Math.abs(args[0]);
          case 'sin':
            if (args.length !== 1) throw new Error('sin(x) yêu cầu 1 tham số (radian).');
            return Math.sin(args[0]);
          case 'cos':
            if (args.length !== 1) throw new Error('cos(x) yêu cầu 1 tham số (radian).');
            return Math.cos(args[0]);
          case 'tan':
            if (args.length !== 1) throw new Error('tan(x) yêu cầu 1 tham số (radian).');
            return Math.tan(args[0]);
          case 'cot':
            if (args.length !== 1) throw new Error('cot(x) yêu cầu 1 tham số (radian).');
            if (Math.abs(Math.sin(args[0])) < 1e-15) throw new Error('cot không xác định tại sin(x)=0.');
            return Math.cos(args[0]) / Math.sin(args[0]);
          case 'asin':
            if (args.length !== 1) throw new Error('asin(x) yêu cầu 1 tham số.');
            return Math.asin(args[0]);
          case 'acos':
            if (args.length !== 1) throw new Error('acos(x) yêu cầu 1 tham số.');
            return Math.acos(args[0]);
          case 'atan':
            if (args.length !== 1) throw new Error('atan(x) yêu cầu 1 tham số.');
            return Math.atan(args[0]);
          case 'deg2rad':
            if (args.length !== 1) throw new Error('deg2rad(deg) yêu cầu 1 tham số.');
            return (args[0] * Math.PI) / 180;
          case 'rad2deg':
            if (args.length !== 1) throw new Error('rad2deg(rad) yêu cầu 1 tham số.');
            return (args[0] * 180) / Math.PI;
          case 'ln':
            if (args.length !== 1 || args[0] <= 0) throw new Error('ln(x) yêu cầu x > 0.');
            return Math.log(args[0]);
          case 'log':
          case 'log10':
            if (args.length === 1) {
              if (args[0] <= 0) throw new Error('log10(x) yêu cầu x > 0.');
              return Math.log10(args[0]);
            }
            if (args.length === 2) {
              // log(base, x)
              const [base, x] = args;
              if (base <= 0 || base === 1 || x <= 0) {
                throw new Error('log(a, b) yêu cầu 0 < a != 1 và b > 0.');
              }
              return Math.log(x) / Math.log(base);
            }
            throw new Error('log nhận 1 tham số (cơ số 10) hoặc 2 tham số log(cơ số, số).');
          case 'log2':
            if (args.length !== 1 || args[0] <= 0) throw new Error('log2(x) yêu cầu x > 0.');
            return Math.log2(args[0]);
          case 'exp':
            if (args.length !== 1) throw new Error('exp(x) yêu cầu 1 tham số.');
            return Math.exp(args[0]);
          case 'pow':
            if (args.length !== 2) throw new Error('pow(a, b) yêu cầu 2 tham số.');
            return Math.pow(args[0], args[1]);
          case 'c':
          case 'ncr':
          case 'comb':
            if (args.length !== 2) throw new Error('C(n, k) yêu cầu 2 tham số.');
            return nCr(args[0], args[1]);
          case 'a':
          case 'npr':
          case 'perm':
            if (args.length === 1) return factorial(args[0]);
            if (args.length === 2) return nPr(args[0], args[1]);
            throw new Error('A(n, k) yêu cầu 2 tham số.');
          case 'p':
          case 'fact':
          case 'factorial':
            if (args.length !== 1) throw new Error('P(n) / factorial(n) yêu cầu 1 tham số.');
            return factorial(args[0]);
          case 'max':
            if (args.length === 0) throw new Error('max(...) cần ít nhất 1 số.');
            return Math.max(...args);
          case 'min':
            if (args.length === 0) throw new Error('min(...) cần ít nhất 1 số.');
            return Math.min(...args);
          case 'round':
            if (args.length !== 1) throw new Error('round(x) yêu cầu 1 tham số.');
            return Math.round(args[0]);
          case 'floor':
            if (args.length !== 1) throw new Error('floor(x) yêu cầu 1 tham số.');
            return Math.floor(args[0]);
          case 'ceil':
            if (args.length !== 1) throw new Error('ceil(x) yêu cầu 1 tham số.');
            return Math.ceil(args[0]);
          default:
            throw new Error(`Hàm chưa hỗ trợ: ${name}`);
        }
      }

      if (lower === 'pi') return Math.PI;
      if (lower === 'e') return Math.E;
      throw new Error(`Biến hoặc hằng số chưa xác định: ${name}`);
    }

    throw new Error('Cú pháp biểu thức toán học không hợp lệ.');
  };

  const result = parseExpression();
  if (pos < tokens.length) {
    throw new Error('Cú pháp dư thừa trong biểu thức toán học.');
  }
  return result;
}

function approximateFraction(value: number): string | undefined {
  if (!Number.isFinite(value) || Number.isInteger(value)) return undefined;
  const sign = value < 0 ? -1 : 1;
  const absVal = Math.abs(value);
  if (absVal > 1e5) return undefined;
  let bestNum = 1;
  let bestDen = 1;
  let bestErr = Math.abs(absVal - 1);
  for (let den = 2; den <= 5000; den++) {
    const num = Math.round(absVal * den);
    const err = Math.abs(absVal - num / den);
    if (err < bestErr) {
      bestErr = err;
      bestNum = num;
      bestDen = den;
      if (err < 1e-11) break;
    }
  }
  if (bestErr < 1e-9 && bestDen > 1) {
    return `${sign < 0 ? '-' : ''}${bestNum}/${bestDen}`;
  }
  return undefined;
}

export interface MathEvalResult {
  expression: string;
  ok: boolean;
  value?: number;
  formattedValue?: string;
  fractionApprox?: string;
  error?: string;
}

export function evaluateMathExpression(expression: string): MathEvalResult {
  const raw = String(expression || '').trim();
  if (!raw) {
    return { expression: '', ok: false, error: 'Biểu thức trống.' };
  }
  try {
    const tokens = tokenizeMath(raw);
    const val = parseAndEval(tokens);
    if (!Number.isFinite(val)) {
      return { expression: raw, ok: false, error: 'Kết quả không xác định (NaN/Infinity).' };
    }
    const cleanVal = Math.abs(val) < 1e-14 ? 0 : Number(val.toPrecision(12));
    const fractionApprox = approximateFraction(cleanVal);
    return {
      expression: raw,
      ok: true,
      value: cleanVal,
      formattedValue: String(cleanVal),
      ...(fractionApprox ? { fractionApprox } : {}),
    };
  } catch (err: any) {
    return {
      expression: raw,
      ok: false,
      error: err?.message || 'Không tính được biểu thức.',
    };
  }
}
