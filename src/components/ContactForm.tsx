import { type SubmitEvent, useEffect, useState } from 'react';
import { limits, supportEmail, type TopicId, topics } from '../data/site';
import Select, { type Option } from './Select';

type Status = 'idle' | 'sending' | 'sent';

const options: Option<TopicId>[] = topics.map(({ id, label }) => ({ value: id, label }));

export default function ContactForm() {
  const [topic, setTopic] = useState<TopicId>('question');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('topic');
    const match = topics.find(({ id }) => id === wanted);
    if (match) setTopic(match.id);
  }, []);

  async function send(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setStatus('sending');
    setError('');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appUrl: '', ...fields, topic }),
      });
      if (response.ok) {
        setStatus('sent');
        return;
      }
      const { error: reason } = (await response.json()) as { error: string };
      setError(reason);
    } catch {
      setError(`We couldn't send your message. Try again or email ${supportEmail}.`);
    }
    setStatus('idle');
  }

  if (status === 'sent') {
    return (
      <div className="contact-form" role="status">
        <h2>Message sent</h2>
        <p>Thanks for writing. We'll reply to the email address you gave us.</p>
        <button type="button" className="button" onClick={() => setStatus('idle')}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={send}>
      <Select label="What's it about?" value={topic} options={options} onChange={setTopic} />
      <label className="field">
        <span>Your name</span>
        <input name="name" autoComplete="name" required maxLength={limits.name} />
      </label>
      <label className="field">
        <span>Your email</span>
        <input name="email" type="email" autoComplete="email" required maxLength={limits.email} />
      </label>
      {topic === 'feature' && (
        <label className="field">
          <span>Link to your app</span>
          <input name="appUrl" type="url" placeholder="https://" required maxLength={limits.appUrl} />
        </label>
      )}
      <label className="field">
        <span>Your message</span>
        <textarea
          name="message"
          rows={6}
          required
          minLength={limits.messageMin}
          maxLength={limits.message}
        />
      </label>
      {/* A trap for spam bots. People can't see it or reach it with the keyboard. */}
      <input className="visually-hidden" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />

      {error && <p className="form-error" role="alert">{error}</p>}
      <button type="submit" className="button" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Send message'}
      </button>
      <p className="form-note">
        We use your details only to reply. See our <a href="/terms/#messages">terms</a>.
      </p>
    </form>
  );
}
