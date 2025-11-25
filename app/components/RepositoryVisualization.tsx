// T012, T014, T015, T019, T020, T030, T032, T043, T044: Main visualization container component

'use client';

import { useEffect, useState } from 'react';
import type { Repository, RateLimitInfo, Commit, RepositoryContributorData } from '../types/github';
import { fetchTriforkRepos, getRateLimitInfo, fetchCommits, fetchContributors } from '../lib/github';
import { clusterByActivity, aggregateCommitsByMonth } from '../lib/clustering';
import ActivityCluster from './ActivityCluster';
import LoadingState from './LoadingState';
import TimelineChart from './TimelineChart';
import ContributorMap from './ContributorMap';

export default function RepositoryVisualization() {
  const [repos, setRepos] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rateLimit, setRateLimit] = useState<RateLimitInfo | null>(null);
  const [selectedRepo, setSelectedRepo] = useState<Repository | null>(null);
  const [commits, setCommits] = useState<Commit[]>([]);
  const [loadingCommits, setLoadingCommits] = useState(false);
  const [showContributorView, setShowContributorView] = useState(false);
  const [contributorData, setContributorData] = useState<RepositoryContributorData[]>([]);
  const [loadingContributors, setLoadingContributors] = useState(false);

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

  // T031: Handle repository selection
  const handleRepositoryClick = async (repo: Repository) => {
    setSelectedRepo(repo);
    setLoadingCommits(true);

    try {
      const owner = repo.full_name.split('/')[0];
      const repoName = repo.full_name.split('/')[1];
      const commitData = await fetchCommits(owner, repoName);
      setCommits(commitData);

      // Update rate limit info after fetch
      const rateLimitInfo = getRateLimitInfo();
      setRateLimit(rateLimitInfo);
    } catch (err) {
      console.error('Error fetching commits:', err);
      setCommits([]);
    } finally {
      setLoadingCommits(false);
    }
  };

  // T035: Handle closing timeline view
  const handleCloseTimeline = () => {
    setSelectedRepo(null);
    setCommits([]);
  };

  // T043 & T044: Handle contributor view toggle and fetch contributor data
  const handleShowContributors = async () => {
    if (contributorData.length > 0) {
      // Already loaded, just toggle view
      setShowContributorView(true);
      return;
    }

    setLoadingContributors(true);
    const data: RepositoryContributorData[] = [];

    // Fetch contributor counts for all repos (limited batch to avoid rate limiting)
    // Only fetch for first 30 repos for demo purposes
    const reposToFetch = repos.slice(0, 30);

    for (const repo of reposToFetch) {
      try {
        const owner = repo.full_name.split('/')[0];
        const repoName = repo.full_name.split('/')[1];
        const contributors = await fetchContributors(owner, repoName);

        data.push({
          repositoryName: repo.name,
          fullName: repo.full_name,
          contributorCount: contributors.length,
          topContributors: contributors.slice(0, 5), // Top 5 contributors
        });

        // Update rate limit info after each fetch
        const rateLimitInfo = getRateLimitInfo();
        setRateLimit(rateLimitInfo);

        // Check if we're approaching rate limit
        if (rateLimitInfo && rateLimitInfo.remaining < 5) {
          console.warn('Approaching rate limit, stopping contributor fetch');
          break;
        }
      } catch (err) {
        console.error(`Error fetching contributors for ${repo.name}:`, err);
      }
    }

    setContributorData(data);
    setLoadingContributors(false);
    setShowContributorView(true);
  };

  // Handle closing contributor view
  const handleCloseContributorView = () => {
    setShowContributorView(false);
  };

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

  // T032: Conditionally render TimelineChart when repository is selected
  if (selectedRepo) {
    if (loadingCommits) {
      return <LoadingState />;
    }

    const monthlyData = aggregateCommitsByMonth(commits);
    return (
      <TimelineChart
        data={monthlyData}
        repositoryName={selectedRepo.name}
        onClose={handleCloseTimeline}
      />
    );
  }

  // T043: Conditionally render ContributorMap when contributor view is active
  if (showContributorView) {
    if (loadingContributors) {
      return <LoadingState />;
    }

    return (
      <ContributorMap
        data={contributorData}
        onClose={handleCloseContributorView}
      />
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

        {/* View Toggle and Legend */}
        <div className="mb-4 p-4 bg-white rounded-lg shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-gray-700">Activity Levels:</h3>
            <button
              onClick={handleShowContributors}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              View Contributor Analysis
            </button>
          </div>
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
        <ActivityCluster clusters={clusters} onRepositoryClick={handleRepositoryClick} />

        {/* Last Updated */}
        <div className="mt-4 text-center text-sm text-gray-500">
          Last updated: {new Date().toLocaleString()}
        </div>
      </div>
    </div>
  );
}
