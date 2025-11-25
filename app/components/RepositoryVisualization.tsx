// T012, T014, T015, T019, T020: Main visualization container component

'use client';

import { useEffect, useState } from 'react';
import type { Repository, RateLimitInfo } from '../types/github';
import { fetchTriforkRepos, getRateLimitInfo } from '../lib/github';
import { clusterByActivity } from '../lib/clustering';
import ActivityCluster from './ActivityCluster';
import LoadingState from './LoadingState';

export default function RepositoryVisualization() {
  const [repos, setRepos] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rateLimit, setRateLimit] = useState<RateLimitInfo | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        const data = await fetchTriforkRepos();
        setRepos(data);

        // Update rate limit info after fetch
        const rateLimitInfo = getRateLimitInfo();
        setRateLimit(rateLimitInfo);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch repositories';
        setError(errorMessage);
        console.error('Error fetching repositories:', err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-red-600 mb-4">Error Loading Repositories</h2>
          <p className="text-gray-700 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (repos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <p className="text-gray-600 text-lg">No repositories found</p>
      </div>
    );
  }

  const clusters = clusterByActivity(repos);

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Trifork Repository Visualization
          </h1>
          <p className="text-gray-600">
            Showing {repos.length} public repositories clustered by activity level
          </p>
        </div>

        {/* Rate Limit Info */}
        {rateLimit && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              GitHub API Rate Limit: {rateLimit.remaining}/{rateLimit.limit} requests remaining
              {rateLimit.remaining < 10 && (
                <span className="ml-2 text-red-600 font-semibold">
                  (Low - approaching limit!)
                </span>
              )}
            </p>
          </div>
        )}

        {/* Activity Cluster Legend */}
        <div className="mb-4 p-4 bg-white rounded-lg shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Activity Levels:</h3>
          <div className="flex flex-wrap gap-4">
            {clusters.map((cluster) => (
              <div key={cluster.level} className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: cluster.color }}
                />
                <span className="text-sm text-gray-700 capitalize">
                  {cluster.level}: {cluster.count} repos
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Visualization */}
        <ActivityCluster clusters={clusters} />

        {/* Last Updated */}
        <div className="mt-4 text-center text-sm text-gray-500">
          Last updated: {new Date().toLocaleString()}
        </div>
      </div>
    </div>
  );
}
