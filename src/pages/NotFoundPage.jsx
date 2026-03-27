import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';

function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center gap-4
                    bg-white px-4 text-center overflow-x-hidden">
      <h1 className="font-heading text-[clamp(4rem,20vw,8rem)] text-primary leading-none">404</h1>
      <p className="font-heading text-fluid-4xl text-graphite">PAGE NOT FOUND</p>
      <p className="text-fluid-sm text-gray-400 max-w-xs text-balance">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Button onClick={() => navigate('/feed')}>Back to Feed</Button>
    </div>
  );
}

export default NotFoundPage;
