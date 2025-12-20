'use client';

import { useState } from 'react';
import { Send, CheckCircle, AlertCircle } from 'lucide-react';

interface WaitlistFormProps {
  dealSlug?: string;
  source?: string;
}

export function WaitlistForm({ dealSlug, source = 'deal_page' }: WaitlistFormProps) {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, dealSlug, source }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to join waitlist');
      }

      setIsSuccess(true);
      setEmail('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="waitlist-success">
        <CheckCircle size={24} className="text-emerald-400" />
        <h3>You're on the list!</h3>
        <p>We'll be in touch with updates on this opportunity.</p>

        <style jsx>{`
          .waitlist-success {
            text-align: center;
            padding: 24px;
            background: rgba(16, 185, 129, 0.1);
            border: 1px solid rgba(16, 185, 129, 0.2);
            border-radius: 12px;
          }
          .waitlist-success h3 {
            font-size: 16px;
            font-weight: 600;
            color: var(--foreground);
            margin: 12px 0 4px;
          }
          .waitlist-success p {
            font-size: 13px;
            color: var(--muted);
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="waitlist-form">
      <div className="waitlist-header">
        <h3>Interested in this deal?</h3>
        <p>Join our investor network for updates and early access.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="your@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={isSubmitting}
        />
        <button type="submit" disabled={isSubmitting || !email}>
          {isSubmitting ? (
            <span>Joining...</span>
          ) : (
            <>
              <Send size={14} />
              <span>Join Waitlist</span>
            </>
          )}
        </button>
      </form>

      {error && (
        <div className="waitlist-error">
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}

      <style jsx>{`
        .waitlist-form {
          background: #111;
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 20px;
        }
        .waitlist-header {
          margin-bottom: 16px;
        }
        .waitlist-header h3 {
          font-size: 15px;
          font-weight: 600;
          color: var(--foreground);
          margin-bottom: 4px;
        }
        .waitlist-header p {
          font-size: 13px;
          color: var(--muted);
        }
        form {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        input {
          width: 100%;
          padding: 10px 14px;
          background: var(--background);
          border: 1px solid var(--border);
          border-radius: 8px;
          font-size: 14px;
          color: var(--foreground);
          outline: none;
          transition: border-color 0.15s;
        }
        input:focus {
          border-color: var(--accent);
        }
        input::placeholder {
          color: var(--muted);
        }
        input:disabled {
          opacity: 0.6;
        }
        button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 10px 16px;
          background: var(--accent);
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: opacity 0.15s;
        }
        button:hover:not(:disabled) {
          opacity: 0.9;
        }
        button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .waitlist-error {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 12px;
          padding: 10px;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
          border-radius: 8px;
          font-size: 13px;
          color: rgb(239, 68, 68);
        }
      `}</style>
    </div>
  );
}
