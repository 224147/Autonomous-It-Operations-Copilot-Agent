import { Zap } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { iconFor, templates } from './templates';

describe('investigation templates', () => {
  it('ships the six built-in templates with unique titles (used as React keys)', () => {
    expect(templates).toHaveLength(6);
    expect(new Set(templates.map((template) => template.title)).size).toBe(templates.length);
  });

  it('maps every template to a dedicated icon', () => {
    for (const template of templates) {
      expect(iconFor(template.icon)).not.toBe(Zap);
    }
  });
});
