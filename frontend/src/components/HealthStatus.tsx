import { useState, useEffect } from 'react';

interface HealthStatus {
  status: string;
  timestamp: string;
  services: {
    express: string;
    postgresql: string;
    redis: string;
  };
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function HealthStatus() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(`${API_URL}/health`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setHealth(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch health status');
      } finally {
        setLoading(false);
      }
    };

    fetchHealth();
    const interval = setInterval(fetchHealth, 5000); // Refresh every 5 seconds

    return () => clearInterval(interval);
  }, []);

  if (loading && !health) {
    return <div>Loading health status...</div>;
  }

  if (error) {
    return <div style={{ color: 'red' }}>Error: {error}</div>;
  }

  if (!health) {
    return <div>No health data available</div>;
  }

  const getStatusColor = (status: string) => {
    return status === 'ok' ? 'green' : 'red';
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>System Health Status</h2>
      <p>
        <strong>Overall Status:</strong>{' '}
        <span style={{ color: getStatusColor(health.status) }}>
          {health.status.toUpperCase()}
        </span>
      </p>
      <p>
        <strong>Last Updated:</strong> {new Date(health.timestamp).toLocaleString()}
      </p>
      <h3>Services:</h3>
      <ul>
        <li>
          <strong>Express:</strong>{' '}
          <span style={{ color: getStatusColor(health.services.express) }}>
            {health.services.express}
          </span>
        </li>
        <li>
          <strong>PostgreSQL:</strong>{' '}
          <span style={{ color: getStatusColor(health.services.postgresql) }}>
            {health.services.postgresql}
          </span>
        </li>
        <li>
          <strong>Redis:</strong>{' '}
          <span style={{ color: getStatusColor(health.services.redis) }}>
            {health.services.redis}
          </span>
        </li>
      </ul>
    </div>
  );
}

