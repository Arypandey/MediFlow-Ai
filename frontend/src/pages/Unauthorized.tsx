import React from 'react';
import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { Button } from '../components/Button';

export const Unauthorized: React.FC = () => (
  <div className="min-h-screen bg-background flex items-center justify-center p-4">
    <div className="text-center">
      <Shield className="w-16 h-16 text-amber-500 mx-auto mb-4" />
      <h1 className="text-2xl font-bold text-primaryText mb-2">Unauthorized</h1>
      <p className="text-secondaryText mb-6">You don't have permission to access this page.</p>
      <Button asChild variant="primary">
        <Link to="/dashboard">Go to Dashboard</Link>
      </Button>
    </div>
  </div>
);

export default Unauthorized;
