import { Injectable, Logger } from '@nestjs/common';
import { spawn } from 'child_process';
import * as path from 'path';
import { execSync } from 'child_process';

@Injectable()
export class TtsService {
  private readonly logger = new Logger(TtsService.name);
  private readonly pythonScript = path.join(__dirname, '..', '..', 'gtts-server.py');

  // Resolve the absolute python path once at startup so it works
  // regardless of what PATH the Node process inherited
  private readonly pythonBin = TtsService.resolvePython();

  private static resolvePython(): string {
    // Try candidates in order
    const candidates = ['python', 'python3', 'py'];
    for (const cmd of candidates) {
      try {
        const result = execSync(`${cmd} -c "import sys; print(sys.executable)"`, {
          encoding: 'utf8',
          timeout: 5000,
          windowsHide: true,
        }).trim();
        if (result) {
          return result; // absolute path e.g. C:\...\python.exe
        }
      } catch {
        // try next
      }
    }
    return 'python'; // last resort
  }

  generateAudio(text: string, lang: string = 'ar'): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const input = JSON.stringify({ text, lang });

      this.logger.log(`Spawning: ${this.pythonBin} ${this.pythonScript}`);
      this.logger.log(`Input: ${input}`);

      const python = spawn(this.pythonBin, [this.pythonScript], {
        timeout: 30000,
        windowsHide: true,
        env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
      });

      let stdout = '';
      let stderr = '';

      python.stdout.on('data', (d) => { stdout += d.toString(); });
      python.stderr.on('data', (d) => {
        stderr += d.toString();
        this.logger.warn(`Python stderr: ${d.toString()}`);
      });

      python.on('close', (code) => {
        this.logger.log(`Python exited with code ${code}, stdout length: ${stdout.length}`);
        if (stderr) this.logger.warn(`stderr: ${stderr}`);

        try {
          const result = JSON.parse(stdout.trim());
          if (result.error) {
            this.logger.error(`Python error: ${result.error}`);
            return reject(new Error(result.error));
          }
          if (result.audio) {
            const buf = Buffer.from(result.audio, 'base64');
            this.logger.log(`Audio buffer ready: ${buf.length} bytes`);
            return resolve(buf);
          }
          reject(new Error('No audio field in Python response'));
        } catch (e) {
          this.logger.error(`JSON parse failed. stdout was: ${stdout.substring(0, 200)}`);
          reject(new Error(`JSON parse error: ${e.message}`));
        }
      });

      python.on('error', (e) => {
        this.logger.error(`Spawn error: ${e.message}`);
        reject(e);
      });

      python.stdin.setDefaultEncoding('utf8');
      python.stdin.write(input, 'utf8');
      python.stdin.end();
    });
  }
}
