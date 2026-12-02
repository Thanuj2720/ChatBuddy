import React from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, ArrowLeft } from 'lucide-react';
import { Button } from '../components/common/Button';

export const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mb-4">
        <MessageSquare className="w-8 h-8" />
      </div>
      <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">404</h1>
      <p className="text-base text-slate-600 mt-2 mb-6">Page not found or moved elsewhere.</p>
      <Link to="/">
        <Button variant="primary" leftIcon={ArrowLeft}>
          Back to Homepage
        </Button>
      </Link>
    </div>
  );
};

