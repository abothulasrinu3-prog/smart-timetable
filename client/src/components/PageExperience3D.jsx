import React from 'react';

const PageExperience3D = ({ eyebrow, title, description, metrics = [] }) => {
  return (
    <section className="glass-card overflow-hidden p-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-primary-600 dark:text-primary-300">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-3xl font-bold">{title}</h2>
      <p className="mt-3 max-w-3xl text-gray-600 dark:text-gray-400">{description}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {metrics.map((metric) => (
          <span
            key={metric}
            className="rounded-full bg-sky-50 px-3 py-1 text-sm font-semibold text-sky-700 dark:bg-sky-900/20 dark:text-sky-200"
          >
            {metric}
          </span>
        ))}
      </div>
    </section>
  );
};

export default PageExperience3D;
