
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import PageHeader from '../../../components/common/PageHeader';

import {
  templates,
  iconFor,
} from '../../investigations/data/templates';

function Templates() {
  const navigate = useNavigate();
  const [category, setCategory] = useState('All');

  const categories = [
    'All',
    ...Array.from(
      new Set(templates.map((template) => template.category))
    ),
  ];

  const filteredTemplates =
    category === 'All'
      ? templates
      : templates.filter(
          (template) => template.category === category
        );

  const handleTemplateSelect = (template: (typeof templates)[number]) => {
    navigate('/new', {
      state: {
        template,
      },
    });
  };

  return (
    <>
      <PageHeader
        title="Investigation Templates"
        desc="Start an investigation faster using predefined issue templates."
      />

      <section className="panel pad">
        <div className="sectionrow">
          <h2>Browse templates</h2>
          <span className="ready">
            {filteredTemplates.length} templates
          </span>
        </div>

        <div className="tabs">
          {categories.map((item) => (
            <button
              key={item}
              className={category === item ? 'sel' : ''}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="templategrid">
          {filteredTemplates.map((template) => {
            const Icon = iconFor(template.icon);

            return (
              <div className="panel template" key={template.title}>
                <div className="templateicon">
                  <Icon />
                </div>

                <span className="pill">
                  {template.category}
                </span>

                <h3>{template.title}</h3>

                <p>{template.desc}</p>

                <button
                  className="secondary"
                  onClick={() => handleTemplateSelect(template)}
                >
                  Use template →
                </button>
              </div>
            );
          })}
        </div>

        {filteredTemplates.length === 0 && (
          <div className="empty">
            <b>No templates found</b>
            <small>Try selecting another category.</small>
          </div>
        )}
      </section>
    </>
  );
}

export default Templates;
