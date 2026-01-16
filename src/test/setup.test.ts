import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

describe('Project Setup Verification', () => {
  describe('TypeScript Configuration', () => {
    it('should have tsconfig.json configured with strict mode', () => {
      const tsconfigPath = path.resolve(__dirname, '../../tsconfig.json');
      const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath, 'utf-8'));

      expect(tsconfig.compilerOptions).toBeDefined();
      expect(tsconfig.compilerOptions.strict).toBe(true);
    });

    it('should have path aliases configured for @/*', () => {
      const tsconfigPath = path.resolve(__dirname, '../../tsconfig.json');
      const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath, 'utf-8'));

      expect(tsconfig.compilerOptions.paths).toBeDefined();
      expect(tsconfig.compilerOptions.paths['@/*']).toContain('./src/*');
    });
  });

  describe('Vitest Configuration', () => {
    it('should run successfully', () => {
      // This test passing proves Vitest is configured and running
      expect(true).toBe(true);
    });

    it('should have jsdom environment available', () => {
      // If jsdom is properly configured, document should be defined
      expect(typeof document).toBe('object');
      expect(document).toBeDefined();
    });
  });

  describe('Project Structure', () => {
    const srcDir = path.resolve(__dirname, '..');

    it('should have app directory', () => {
      expect(fs.existsSync(path.join(srcDir, 'app'))).toBe(true);
    });

    it('should have components directory', () => {
      expect(fs.existsSync(path.join(srcDir, 'components'))).toBe(true);
    });

    it('should have services directory', () => {
      expect(fs.existsSync(path.join(srcDir, 'services'))).toBe(true);
    });

    it('should have repositories directory', () => {
      expect(fs.existsSync(path.join(srcDir, 'repositories'))).toBe(true);
    });

    it('should have lib directory', () => {
      expect(fs.existsSync(path.join(srcDir, 'lib'))).toBe(true);
    });

    it('should have types directory', () => {
      expect(fs.existsSync(path.join(srcDir, 'types'))).toBe(true);
    });
  });
});
