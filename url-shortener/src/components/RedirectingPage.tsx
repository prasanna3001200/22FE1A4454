// src/components/RedirectingPage.tsx
import React, { useState, useEffect } from 'react';
import { logger } from '../services/logging';
import { Link } from '../types/index.d';

interface Props {
  redirectCode: string;
  shortlinks: Link[];
  setShortlinks: React.Dispatch<React.SetStateAction<Link[]>>;
}

const RedirectingPage: React.FC<Props> = ({ redirectCode, shortlinks, setShortlinks }) => {
  const [redirectUrl, setRedirectUrl] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    logger.log(`Received request to redirect with code: ${redirectCode}`);

    const handleRedirect = () => {
      if (!redirectCode || shortlinks.length === 0) {
        logger.error('No redirect code or shortlinks array provided.');
        return;
      }

      const linkIndex = shortlinks.findIndex(link => link.shortCode === redirectCode);
      const linkData = shortlinks[linkIndex];

      if (!linkData) {
        logger.error(`Short URL not found for code: ${redirectCode}`);
        setError('Short URL not found.');
        setLoading(false);
        return;
      }

      const now = new Date();
      const expiryDate = new Date(linkData.expiryDate);

      if (now.getTime() > expiryDate.getTime()) {
        logger.error(`Short URL for code ${redirectCode} has expired.`, { expiryDate: linkData.expiryDate });
        setError('This short URL has expired.');
        setLoading(false);
        return;
      }

      const referrer = document.referrer || 'direct';
      const location = 'Unknown (Simulated)';
      const updatedLinks = [...shortlinks];
      if (!updatedLinks[linkIndex].clicks) {
        updatedLinks[linkIndex].clicks = [];
      }
      updatedLinks[linkIndex].clicks.push({
        timestamp: now.toISOString(),
        source: referrer,
        location: location
      });
      localStorage.setItem('url-shortener-links-guest-user-12345', JSON.stringify(updatedLinks));
      setShortlinks(updatedLinks);

      setRedirectUrl(linkData.longUrl);
      logger.log(`Redirecting to: ${linkData.longUrl}`, { clickData: updatedLinks[linkIndex].clicks.at(-1) });

      setTimeout(() => {
        window.location.href = linkData.longUrl;
      }, 2000);
      setLoading(false);
    };

    handleRedirect();
  }, [redirectCode, shortlinks, setShortlinks]);

  return (
    <div className="flex-container">
      <div className="card">
        <h1 className="text-center">
          Redirecting...
        </h1>
        <p className="text-center">
          You are being redirected to:
        </p>
        <div className="redirect-url text-center">
          {redirectUrl}
        </div>
        {loading && (
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
        )}
        {error && <p className="error-message text-center">{error}</p>}
      </div>
    </div>
  );
};

export default RedirectingPage;
