import { getCvData } from './getCv';
import { buildFileSystem } from './filesystem';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

test.each([
  ['fr', 'CV-Leroux-Maxence-FR.pdf', '0fd9eb6782f03d03f764e8c71ee8e7ff03499673fbdd382945112bf9eb74ca47', /sept\. 2025.*déc\. 2026/, /via MaxaDev/],
  ['en', 'CV-Maxence-Leroux-EN.pdf', '2044f76b00c1c7921c3189f1c056f609cabf40858729e115a85e1a62328cdcfc', /Sept\. 2025.*Dec\. 2026/, /through MaxaDev/],
])('matches approved V3 PDF and career chronology (%s)', (locale, pdf, digest, dates, through) => {
  const cv = getCvData(locale);
  expect(cv.skillsData.Experiences[0].Name).toBe('MaxaDev');
  expect(cv.skillsData.Experiences[1].Name).toBe('ArcelorMittal Distribution Solutions France');
  expect(cv.skillsData.Experiences[1].Details[0]).toMatch(dates);
  expect(cv.skillsData.Experiences[1].Details[0]).toMatch(through);
  expect(cv.skillsData.Experiences[1].Details[1]).toMatch(/Sales Cockpit/);
  expect(cv.profile.description).not.toMatch(/Actuellement|Currently/);
  expect(cv.skillsData.Technologies.flatMap((item) => item.Details)).toEqual(expect.arrayContaining(['SwiftUI', 'Android SDK', 'TestFlight', 'scikit-learn', 'Redis']));
  const { FILES } = buildFileSystem(cv, locale);
  expect(FILES.cvPdf.path).toBe(`/files/${pdf}`);
  expect(createHash('sha256').update(fs.readFileSync(path.join(process.cwd(), 'public', 'files', pdf))).digest('hex')).toBe(digest);
});
