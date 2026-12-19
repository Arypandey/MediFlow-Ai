import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';

export const NotFound: React.FC = () => (
  <div className="min-h-screen bg-background flex items-center justify-center p-4">
    <div className="text-center">
      <div className="text-6xl text-blue-600 mb-4">404</div>
      <h1 className="text-2xl font-bold text-primaryText mb-2">Page not found</h1>
      <p className="text-secondaryText mb-6">The page you are looking for does not exist.</p>
      <Button asChild variant="primary">
        <Link to="/dashboard">Go to Dashboard</Link>
      </Button>
    </div>
  </div>
);

export default NotFound;
