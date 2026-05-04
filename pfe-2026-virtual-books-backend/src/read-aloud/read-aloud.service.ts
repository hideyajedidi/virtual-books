import { Injectable, Logger } from '@nestjs/common';
import { spawn, execSync } from 'child_process';
import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';

export interface ReadAloudResult {
  score: number;
  feedback: string;
  incorrectWords: string[];
  spokenText?: string;
}

@Injectable()
export class ReadAloudService {
  private readonly logger = new Logger(ReadAloudService.name);

  /** Absolute path to the Whisper Python microservice script */
  private readonly whisperScript = path.join(
    __dirname,
    '..',
    '..',
    'whisper-service',
    'whisper_stt.py',
  );

  /** Resolve Python binary once at startup (mirrors TtsService pattern) */
  private readonly pythonBin = ReadAloudService.resolvePython();

  private static resolvePython(): string {
    const candidates = ['python', 'python3', 'py'];
    for (const cmd of candidates) {
      try {
        const result = execSync(`${cmd} -c "import sys; print(sys.executable)"`, {
          encoding: 'utf8',
          timeout: 5000,
          windowsHide: true,
        }).trim();
        if (result) return result;
      } catch {
        // try next candidate
      }
    }
    return 'python';
  }

  // ─────────────────────────────────────────────
  //  Public entry point
  // ─────────────────────────────────────────────

  async evaluateReading(
    audioBuffer: Buffer,
    referenceText: string,
  ): Promise<ReadAloudResult> {
    // 1. Write audio to a temp file so the Python script can read it
    const tmpDir = os.tmpdir();
    const tmpAudio = path.join(tmpDir, `ra_audio_${Date.now()}.webm`);
    fs.writeFileSync(tmpAudio, audioBuffer);

    try {
      // 2. Transcribe via local Whisper
      const isFrench = /[a-zA-Z]/.test(referenceText);
      const lang = isFrench ? 'fr' : 'ar';
      
      const spokenText = await this.transcribeAudio(tmpAudio, lang);
      this.logger.log(`Whisper transcript (${lang}): "${spokenText}"`);

      // DEBUG: Write to a file we can check
      try {
        const refWords = this.tokenize(referenceText);
        const spkWords = this.tokenize(spokenText);
        const logPath = path.join(process.cwd(), 'read_aloud_debug.log');
        fs.appendFileSync(logPath, `\n--- ${new Date().toISOString()} ---\nLang: ${lang}\nRef: ${referenceText}\nRefTokens: ${refWords.join('|')}\nSpoken: ${spokenText}\nSpkTokens: ${spkWords.join('|')}\nScore: ${this.compareTexts(referenceText, spokenText).score}%\n`);
      } catch {}

      // 3. Compare and score
      return this.compareTexts(referenceText, spokenText);
    } finally {
      // Always clean up temp file
      try { fs.unlinkSync(tmpAudio); } catch { /* ignore */ }
    }
  }

  // ─────────────────────────────────────────────
  //  Private: call the Whisper Python script
  // ─────────────────────────────────────────────

  private transcribeAudio(audioPath: string, lang = 'ar'): Promise<string> {
    return new Promise((resolve, reject) => {
      this.logger.log(`Spawning Whisper: ${this.pythonBin} ${this.whisperScript} --lang=${lang}`);

      const python = spawn(
        this.pythonBin,
        [this.whisperScript, audioPath, lang],
        {
          // 10 minutes: covers first-run model download (~139 MB) + inference time
          timeout: 600_000,
          windowsHide: true,
          env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
        },
      );

      let stdout = '';
      let stderr = '';

      python.stdout.on('data', (d) => { stdout += d.toString(); });
      python.stderr.on('data', (d) => {
        stderr += d.toString();
        this.logger.warn(`Whisper stderr: ${d.toString().trim()}`);
      });

      python.on('close', (code) => {
        this.logger.log(`Whisper exited ${code}. stdout="${stdout.trim()}"`);

        // null exit code = process was killed (e.g. timeout or SIGKILL)
        if (code === null) {
          return reject(
            new Error(
              'Whisper process was killed — likely a timeout during first-run model download. ' +
              'Run the pre-download script first: python whisper-service/download_model.py',
            ),
          );
        }

        if (!stdout.trim()) {
          return reject(
            new Error(
              `Whisper produced no output (exit ${code}). ` +
              'If this is the first run, the model is still downloading — please wait and retry.',
            ),
          );
        }

        try {
          // Extract the JSON object from the output (handles cases where Whisper or Python prints extra logs)
          const jsonMatch = stdout.match(/\{.*?\}(?=\s*$)/s) || stdout.match(/\{.*?\}/s);
          if (!jsonMatch) {
             return reject(new Error(`Whisper produced no JSON. Output: ${stdout.substring(0, 500)}`));
          }
          const parsed = JSON.parse(jsonMatch[0]);
          if (parsed.error) return reject(new Error(parsed.error));
          resolve((parsed.text ?? '').trim());
        } catch (e) {
          reject(new Error(`Whisper result parsing failed: ${e.message}. Raw output: ${stdout.substring(0, 200)}`));
        }
      });

      python.on('error', (e) => {
        this.logger.error(`Whisper spawn error: ${e.message}`);
        reject(e);
      });
    });
  }

  // ─────────────────────────────────────────────
  //  Private: NLP comparison (pure TS, no deps)
  // ─────────────────────────────────────────────

  private compareTexts(reference: string, spoken: string): ReadAloudResult {
    const refWords = this.tokenize(reference);
    const spkWords = this.tokenize(spoken);

    // Word-level similarity with Levenshtein distance
    const incorrectWords: string[] = [];
    let totalScore = 0;

    for (const refWord of refWords) {
      // Find closest match in spoken words
      let bestSim = 0;
      for (const spkWord of spkWords) {
        const sim = this.wordSimilarity(refWord, spkWord);
        if (sim > bestSim) bestSim = sim;
      }
      totalScore += bestSim;
      if (bestSim < 0.75) {
        incorrectWords.push(refWord);
      }
    }

    const score =
      refWords.length > 0
        ? Math.round((totalScore / refWords.length) * 100)
        : 0;

    const isFrench = /[a-zA-Z]/.test(reference);
    const feedback = this.buildFeedback(score, isFrench);

    return { score, feedback, incorrectWords, spokenText: spoken };
  }

  /** Tokenise Arabic/Latin text into normalised lowercase words without punctuation and diacritics */
  private tokenize(text: string): string[] {
    // 1. Normalize to NFKC to collapse Arabic Presentation Forms (ligatures) into standard characters
    let normalized = text.normalize('NFKC').toLowerCase();

    // 2. Remove diacritics (tashkeel), kashida, and other Arabic marks
    normalized = normalized.replace(/[\u064B-\u065F\u0670\u0640\u0617-\u061A\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]/g, '');

    // 3. Normalize Arabic letters to their base forms (including Alif Wasla ٱ)
    normalized = normalized
      .replace(/[إأآاٱ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/ئ/g, 'ء')
      .replace(/ؤ/g, 'ء');

    // 4. Remove all non-letter, non-number, non-space characters
    normalized = normalized.replace(/[^\p{L}\p{N}\s]/gu, '');

    return normalized
      .split(/\s+/)
      .filter((w) => w.length > 0);
  }

  /** Similarity ∈ [0,1] based on Levenshtein edit distance */
  private wordSimilarity(a: string, b: string): number {
    if (a === b) return 1;
    const maxLen = Math.max(a.length, b.length);
    if (maxLen === 0) return 1;
    const dist = this.levenshtein(a, b);
    return 1 - dist / maxLen;
  }

  private levenshtein(a: string, b: string): number {
    const m = a.length;
    const n = b.length;
    const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
      Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
    );
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        dp[i][j] =
          a[i - 1] === b[j - 1]
            ? dp[i - 1][j - 1]
            : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
    return dp[m][n];
  }

  /** Child-friendly feedback messages in Arabic or French */
  private buildFeedback(score: number, isFrench: boolean): string {
    if (isFrench) {
      if (score >= 90) return 'Excellent ! Tu es une vraie star ! 🌟🎉';
      if (score >= 75) return 'Très bien ! C\'est super ! 👏😊';
      if (score >= 55) return 'Bien ! Continue comme ça ! 💪😄';
      if (score >= 35) return 'Réessaie encore, tu peux le faire ! 😊🔁';
      return 'N\'abandonne pas ! L\'entraînement fait la différence ! 🌈💡';
    }

    if (score >= 90) return 'ممتاز! أنت نجم حقيقي! 🌟🎉';
    if (score >= 75) return 'أحسنت! أداء رائع! 👏😊';
    if (score >= 55) return 'جيد! استمر في المحاولة! 💪😄';
    if (score >= 35) return 'حاول مرة أخرى، أنت تستطيع! 😊🔁';
    return 'لا تيأس! التدريب يصنع الفارق! 🌈💡';
  }
}
