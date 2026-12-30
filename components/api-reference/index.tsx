import styles from "./api-reference.module.scss";

type ApiMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS";

type ApiParameter = {
  name: string;
  in: string;
  type: string;
  required: boolean;
  description: string;
};

type ApiResponse = {
  status: string;
  contentType: string;
  description: string;
  example: unknown;
  fields: ApiParameter[];
};

export type ApiEndpointData = {
  title: string;
  description: string;
  tag: string;
  method: ApiMethod;
  path: string;
  operationId: string;
  requestTitle: string;
  authorizations: ApiParameter[];
  pathParameters: ApiParameter[];
  queryParameters: ApiParameter[];
  headerParameters: ApiParameter[];
  responses: ApiResponse[];
  requestExample: string;
  relatedTopics: string[];
};

type ApiEndpointPageProps = {
  data: ApiEndpointData;
};

function MethodBadge({ method }: { method: ApiMethod }) {
  return (
    <span className={styles.methodBadge} data-method={method}>
      {method}
    </span>
  );
}

function StaticIconButton({
  label,
  icon
}: {
  label: string;
  icon: string;
}) {
  return (
    <button className={styles.iconButton} type="button" aria-label={label} title={label}>
      {icon}
    </button>
  );
}

function FieldBadges({ parameter }: { parameter: ApiParameter }) {
  return (
    <span className={styles.badges}>
      <span>{parameter.type}</span>
      <span>{parameter.in}</span>
      {parameter.required ? <span data-required="true">required</span> : null}
    </span>
  );
}

function ParameterRow({ parameter }: { parameter: ApiParameter }) {
  return (
    <div className={styles.parameterRow}>
      <div className={styles.parameterMeta}>
        <code>{parameter.name}</code>
        <FieldBadges parameter={parameter} />
      </div>
      {parameter.description ? <p>{parameter.description}</p> : null}
    </div>
  );
}

function Section({
  title,
  children,
  meta
}: {
  title: string;
  children: React.ReactNode;
  meta?: string;
}) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h2>{title}</h2>
        {meta ? <span>{meta}</span> : null}
      </div>
      {children}
    </section>
  );
}

function renderPath(path: string) {
  return path.split(/(\{[^}]+\})/g).map((part) => {
    if (!part) {
      return null;
    }

    if (part.startsWith("{") && part.endsWith("}")) {
      return (
        <span className={styles.pathToken} key={part}>
          {part}
        </span>
      );
    }

    return part;
  });
}

function CodePanel({
  title,
  code,
  badge
}: {
  title: string;
  code: string;
  badge?: string;
}) {
  return (
    <div className={styles.codePanel}>
      <div className={styles.codeHeader}>
        <span>{title}</span>
        <div className={styles.codeActions}>
          {badge ? <span className={styles.codeBadge}>{badge}</span> : null}
          <StaticIconButton icon="copy" label={`Copy ${title}`} />
        </div>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function formatExample(example: unknown) {
  if (typeof example === "string") {
    return example;
  }

  return JSON.stringify(example ?? {}, null, 2);
}

export function ApiEndpointPage({ data }: ApiEndpointPageProps) {
  const firstResponse = data.responses[0];

  return (
    <div className={`${styles.root} not-prose`}>
      <div className={styles.contentColumn}>
        <main className={styles.main}>
          <div className={styles.eyebrow}>{data.tag}</div>
          <header className={styles.header}>
            <div>
              <h1>{data.title}</h1>
              <p>{data.description}</p>
            </div>
            <button className={styles.copyPageButton} type="button" aria-label="Copy page">
              <span>copy</span>
              Copy page
            </button>
          </header>

          <div className={styles.endpointBar}>
            <div className={styles.endpointPath}>
              <MethodBadge method={data.method} />
              <code>{renderPath(data.path)}</code>
            </div>
            <button className={styles.tryButton} type="button" aria-label="Try it">
              Try it
            </button>
          </div>

          {data.authorizations.length > 0 ? (
            <Section title="Authorizations">
              {data.authorizations.map((parameter) => (
                <ParameterRow key={`${parameter.in}-${parameter.name}`} parameter={parameter} />
              ))}
            </Section>
          ) : null}

          {data.pathParameters.length > 0 ? (
            <Section title="Path Parameters">
              {data.pathParameters.map((parameter) => (
                <ParameterRow key={`${parameter.in}-${parameter.name}`} parameter={parameter} />
              ))}
            </Section>
          ) : null}

          {firstResponse ? (
            <Section
              title="Response"
              meta={`${firstResponse.status} - ${firstResponse.contentType}`}
            >
              {firstResponse.description ? (
                <p className={styles.responseDescription}>{firstResponse.description}</p>
              ) : null}
              {firstResponse.fields.map((parameter) => (
                <ParameterRow key={`${parameter.in}-${parameter.name}`} parameter={parameter} />
              ))}
            </Section>
          ) : null}

          {data.relatedTopics.length > 0 ? (
            <section className={styles.relatedTopics}>
              <span>Related topics</span>
              {data.relatedTopics.map((topic) => (
                <a href="#" key={topic}>
                  <span>doc</span>
                  {topic}
                </a>
              ))}
            </section>
          ) : null}
        </main>
      </div>

      <aside className={styles.examples} aria-label="API examples">
        <CodePanel title="Trigger update" badge="cURL" code={data.requestExample} />
        {data.responses.map((response) => (
          <CodePanel
            key={response.status}
            title={response.status}
            code={formatExample(response.example)}
          />
        ))}
      </aside>
    </div>
  );
}

