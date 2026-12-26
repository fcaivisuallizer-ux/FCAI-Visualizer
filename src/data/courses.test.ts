import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { COURSES } from './courses';
import { COURSE_HERO_VISUALS } from '../features/home/courseHeroVisuals';

const MARKS_DIR = resolve(process.cwd(), 'src/marks');

describe('course catalog & marks', () => {
  it('assigns a distinct visual to every course overview', () => {
    const artKeys = COURSES.map((course) => course.heroArt);

    expect(new Set(artKeys).size).toBe(COURSES.length);
    artKeys.forEach((key) => expect(COURSE_HERO_VISUALS).toHaveProperty(key));
  });

  it('requires a distinct, existing SVG mark for every course', () => {
    const marks = COURSES.map((course) => course.mark);
    expect(new Set(marks).size).toBe(COURSES.length);

    for (const course of COURSES) {
      expect(course.mark, `${course.id} is missing a mark`).toBeTruthy();
      const file = course.mark.endsWith('.svg') ? course.mark : `${course.mark}.svg`;
      const svgPath = resolve(MARKS_DIR, file);
      expect(existsSync(svgPath), `Missing SVG mark at ${svgPath}`).toBe(true);
      const svg = readFileSync(svgPath, 'utf8');
      expect(svg).toContain('<svg');
      expect(svg).toContain('viewBox="0 0 48 48"');
    }
  });
});
