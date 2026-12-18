export interface ContactFields {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export type ContactErrors = Partial<Record<keyof ContactFields, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContact(fields: ContactFields): ContactErrors {
  const errors: ContactErrors = {};
  if (!fields.name.trim()) errors.name = 'author is required';
  else if (fields.name.trim().length > 100) errors.name = 'author is too long';
  if (!fields.email.trim()) errors.email = 'email is required';
  else if (!EMAIL_PATTERN.test(fields.email.trim())) errors.email = 'email is not valid';
  if (!fields.subject.trim()) errors.subject = 'subject is required';
  else if (fields.subject.trim().length > 150) errors.subject = 'subject is too long';
  if (!fields.message.trim()) errors.message = 'message is required';
  else if (fields.message.trim().length < 5) errors.message = 'message is too short';
  else if (fields.message.trim().length > 5000) errors.message = 'message is too long';
  return errors;
}

export function buildMailto(fields: ContactFields, to = 'eddydarell@gmail.com'): string {
  const subject = encodeURIComponent(fields.subject.trim());
  const body = encodeURIComponent(`From: ${fields.name.trim()} <${fields.email.trim()}>\n\n${fields.message.trim()}`);
  return `mailto:${to}?subject=${subject}&body=${body}`;
}

export interface SubmitResult {
  mode: 'web3forms' | 'mailto';
  mailto?: string;
  error?: string;
}

export async function submitContact(
  fields: ContactFields,
  options: { accessKey?: string; fetchImpl?: typeof fetch; to?: string } = {}
): Promise<SubmitResult> {
  const errors = validateContact(fields);
  if (Object.keys(errors).length) {
    return { mode: 'mailto', error: Object.values(errors)[0], mailto: buildMailto(fields, options.to) };
  }
  const accessKey = options.accessKey?.trim();
  if (accessKey) {
    const fetcher = options.fetchImpl ?? fetch;
    try {
      const response = await fetcher('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          name: fields.name.trim(),
          email: fields.email.trim(),
          subject: fields.subject.trim(),
          message: fields.message.trim(),
          botcheck: false
        })
      });
      const data = (await response.json().catch(() => ({}))) as { success?: boolean; message?: string };
      if (response.ok && data.success !== false) return { mode: 'web3forms' };
      return {
        mode: 'mailto',
        error: data.message || `Web3Forms returned ${response.status}`,
        mailto: buildMailto(fields, options.to)
      };
    } catch (error) {
      return {
        mode: 'mailto',
        error: error instanceof Error ? error.message : 'network error',
        mailto: buildMailto(fields, options.to)
      };
    }
  }
  return { mode: 'mailto', mailto: buildMailto(fields, options.to) };
}
