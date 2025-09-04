// src/components/UrlShortenerForm.tsx
import React, { useState } from 'react';
import { logger } from '../services/logging';
import { Link, ShortenFormInput } from '../types/index.d';

interface Props {
  shortlinks: Link[];
  setShortlinks: React.Dispatch<React.SetStateAction<Link[]>>;
}

const STORAGE_KEY = 'url-shortener-links-guest-user-12345';

const UrlShortenerForm: React.FC<Props> = ({ shortlinks, setShortlinks }) => {
  const [formInputs, setFormInputs] = useState<ShortenFormInput[]>([
    { longUrl: '', validityMinutes: '', customCode: '' },
  ]);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  // Helper functions to generate and validate URLs...
  const generateShortCode = (length: number = 6): string => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const isCodeUnique = (code: string): boolean => {
    return !shortlinks.some(link => link.shortCode === code);
  };

  const validateUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch (_) {
      return false;
    }
  };

  const addShortenInput = (): void => {
    if (formInputs.length < 5) {
      setFormInputs([...formInputs, { longUrl: '', validityMinutes: '', customCode: '' }]);
      logger.log('New URL input field added.');
    }
  };

  const removeShortenInput = (index: number): void => {
    const newInputs = formInputs.filter((_, i) => i !== index);
    setFormInputs(newInputs);
    logger.log(`URL input field at index ${index} removed.`);
  };

  const handleInputChange = (index: number, e: React.ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;
    const newInputs = [...formInputs];
    newInputs[index] = {
      ...newInputs[index],
      [name]: name === 'validityMinutes' ? parseInt(value) || '' : value,
    };
    setFormInputs(newInputs);
    logger.log(`Input field ${name} for URL at index ${index} updated.`, { value: value });
  };

  const handleShortenAll = (): void => {
    logger.log('Attempting to shorten all URLs.');
    setError('');
    setLoading(true);
    let successCount = 0;

    const updatedLinks = [...shortlinks];
    let hasError = false;

    formInputs.forEach((input, index) => {
      if (!input.longUrl) {
        logger.log(`Skipping empty input field at index ${index}.`);
        return;
      }

      if (!validateUrl(input.longUrl)) {
        setError(`Please enter a valid URL for field ${index + 1}.`);
        logger.error(`Validation failed: Invalid URL for field ${index + 1}.`, { url: input.longUrl });
        hasError = true;
        return;
      }
      if (input.validityMinutes !== '' && (typeof input.validityMinutes !== 'number' || input.validityMinutes <= 0)) {
        setError(`Please enter a valid number of minutes for field ${index + 1}.`);
        logger.error(`Validation failed: Invalid validity minutes for field ${index + 1}.`, { minutes: input.validityMinutes });
        hasError = true;
        return;
      }

      let codeToUse = input.customCode || generateShortCode();
      if (!isCodeUnique(codeToUse)) {
        if (input.customCode) {
          setError(`The custom code "${input.customCode}" is already in use.`);
          logger.error(`Validation failed: Custom code "${input.customCode}" is already in use.`);
          hasError = true;
          return;
        }
        codeToUse = generateShortCode();
        if (!isCodeUnique(codeToUse)) {
          setError(`Failed to generate a unique shortcode for field ${index + 1}.`);
          logger.error(`Failed to generate a unique shortcode for field ${index + 1}.`);
          hasError = true;
          return;
        }
      }

      const validity = input.validityMinutes || 30;
      const now = new Date();
      const expiryDate = new Date(now.getTime() + validity * 60000).toISOString();

      const newLink: Link = {
        longUrl: input.longUrl,
        shortCode: codeToUse,
        createdAt: now.toISOString(),
        expiryDate: expiryDate,
        clicks: []
      };

      updatedLinks.unshift(newLink);
      successCount++;
      logger.log(`Successfully shortened a URL.`, { shortCode: codeToUse, longUrl: input.longUrl });
    });

    if (hasError) {
      setLoading(false);
      return;
    }

    if (successCount > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedLinks));
      setShortlinks(updatedLinks);
      setFormInputs([{ longUrl: '', validityMinutes: '', customCode: '' }]);
      logger.log(`Successfully shortened ${successCount} URL(s). UI updated.`);
    }

    setLoading(false);
    logger.log('URL shortening process finished.');
  };

  return (
    <div className="flex-container">
      <div className="card container margin-bottom">
        <h1 className="text-center">Swiftly</h1>
        <p className="text-center">Your fast and simple URL shortener.</p>

        <div className="form-group">
          {formInputs.map((input, index) => (
            <div key={index} className="form-group">
              <div className="flex-row-center">
                <h3>URL {index + 1}</h3>
                {formInputs.length > 1 && (
                  <button
                    onClick={() => removeShortenInput(index)}
                    className="button button-secondary"
                  >
                    Remove
                  </button>
                )}
              </div>
              <input
                type="url"
                name="longUrl"
                value={input.longUrl}
                onChange={(e) => handleInputChange(index, e)}
                placeholder="Enter a long URL here..."
                className="input-field"
              />
              <div className="form-row">
                <input
                  type="number"
                  name="validityMinutes"
                  value={input.validityMinutes}
                  onChange={(e) => handleInputChange(index, e)}
                  placeholder="Validity (in min)"
                  className="input-field input-group"
                />
                <input
                  type="text"
                  name="customCode"
                  value={input.customCode}
                  onChange={(e) => handleInputChange(index, e)}
                  placeholder="Optional: custom shortcode"
                  className="input-field input-group"
                />
              </div>
            </div>
          ))}

          <div className="button-group">
            {formInputs.length < 5 && (
              <button
                onClick={addShortenInput}
                className="button button-secondary"
              >
                Add another URL
              </button>
            )}
            <button
              onClick={handleShortenAll}
              disabled={loading || formInputs.every(input => !input.longUrl)}
              className="button button-primary"
            >
              {loading ? (
                <div className="spinner"></div>
              ) : 'Shorten All URLs'}
            </button>
          </div>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
      </div>

      <div className="card container">
        <h2 className="text-center">URL Statistics</h2>
        {shortlinks.length === 0 ? (
          <p className="text-center">
            You haven't shortened any URLs yet.
          </p>
        ) : (
          <ul className="stats-list">
            {shortlinks.map((link, index) => {
              const expiryDate = new Date(link.expiryDate);
              const isExpired = new Date().getTime() > expiryDate.getTime();
              return (
                <li key={link.shortCode + index} className={`stats-item ${isExpired ? 'expired' : 'active'}`}>
                  <div>
                    <span>
                      <a href={`/?code=${link.shortCode}`} target="_blank" rel="noopener noreferrer">
                        {window.location.origin}/?code={link.shortCode}
                      </a>
                    </span>
                    <span>
                      {isExpired ? 'Expired' : 'Active'}
                    </span>
                  </div>
                  <div>
                    Original URL: {link.longUrl}
                  </div>
                  <div>
                    <div>Created: {new Date(link.createdAt).toLocaleString()}</div>
                    <div>Expires: {expiryDate.toLocaleString()}</div>
                    <div>
                      Clicks: <span>{link.clicks.length}</span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default UrlShortenerForm;
