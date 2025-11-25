// T039, T046, T047: Contributor analysis component using Nivo Bar chart

'use client';

import { ResponsiveBar } from '@nivo/bar';
import type { RepositoryContributorData } from '../types/github';

interface Props {
  data: RepositoryContributorData[];
  onClose: () => void;
}

export default function ContributorMap({ data, onClose }: Props) {
  // Sort by contributor count descending and take top 20
  const topRepos = [...data]
    .sort((a, b) => b.contributorCount - a.contributorCount)
    .slice(0, 20);

  // Transform data for Nivo Bar chart
  const chartData = topRepos.map((repo) => ({
    repository: repo.repositoryName,
    contributors: repo.contributorCount,
  }));

  // Store additional data separately for tooltips
  const repoMetadata = new Map(
    topRepos.map((repo) => [
      repo.repositoryName,
      {
        fullName: repo.fullName,
        topContributors: repo.topContributors,
      },
    ])
  );

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header with back button */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Contributor Analysis
            </h1>
            <p className="text-gray-600">
              Top {topRepos.length} repositories by contributor count
            </p>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-lg transition-colors"
          >
            ← Back to Overview
          </button>
        </div>

        {/* Chart */}
        <div className="bg-white rounded-lg shadow-md p-6" style={{ height: '600px' }}>
          {chartData.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-gray-500">No contributor data available</p>
            </div>
          ) : (
            <ResponsiveBar
              data={chartData}
              keys={['contributors']}
              indexBy="repository"
              margin={{ top: 50, right: 130, bottom: 100, left: 60 }}
              padding={0.3}
              valueScale={{ type: 'linear' }}
              indexScale={{ type: 'band', round: true }}
              colors={{ scheme: 'nivo' }}
              borderColor={{
                from: 'color',
                modifiers: [['darker', 1.6]],
              }}
              axisTop={null}
              axisRight={null}
              axisBottom={{
                tickSize: 5,
                tickPadding: 5,
                tickRotation: -45,
                legend: 'Repository',
                legendPosition: 'middle',
                legendOffset: 80,
              }}
              axisLeft={{
                tickSize: 5,
                tickPadding: 5,
                tickRotation: 0,
                legend: 'Number of Contributors',
                legendPosition: 'middle',
                legendOffset: -40,
              }}
              labelSkipWidth={12}
              labelSkipHeight={12}
              labelTextColor={{
                from: 'color',
                modifiers: [['darker', 1.6]],
              }}
              legends={[
                {
                  dataFrom: 'keys',
                  anchor: 'bottom-right',
                  direction: 'column',
                  justify: false,
                  translateX: 120,
                  translateY: 0,
                  itemsSpacing: 2,
                  itemWidth: 100,
                  itemHeight: 20,
                  itemDirection: 'left-to-right',
                  itemOpacity: 0.85,
                  symbolSize: 20,
                  effects: [
                    {
                      on: 'hover',
                      style: {
                        itemOpacity: 1,
                      },
                    },
                  ],
                },
              ]}
              tooltip={({ data }) => {
                const repoData = data as { repository: string; contributors: number };
                const metadata = repoMetadata.get(repoData.repository);
                return (
                  <div className="bg-white p-3 shadow-lg rounded border border-gray-200 max-w-sm">
                    <div className="font-bold text-gray-900 mb-1">
                      {repoData.repository}
                    </div>
                    {metadata && (
                      <div className="text-sm text-gray-600 mb-2">
                        {metadata.fullName}
                      </div>
                    )}
                    <div className="text-sm text-gray-700 mb-2">
                      <span className="font-semibold">Total Contributors:</span>{' '}
                      {repoData.contributors}
                    </div>
                    {metadata && metadata.topContributors && metadata.topContributors.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-gray-200">
                        <div className="text-xs font-semibold text-gray-700 mb-1">
                          Top Contributors:
                        </div>
                        <div className="space-y-1">
                          {metadata.topContributors.slice(0, 3).map((contributor) => (
                            <div
                              key={contributor.login}
                              className="text-xs text-gray-600 flex items-center justify-between"
                            >
                              <span className="font-medium">{contributor.login}</span>
                              <span className="text-gray-500">
                                {contributor.contributions} commits
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }}
              role="application"
              ariaLabel="Repository contributor count bar chart"
            />
          )}
        </div>

        {/* Summary Stats */}
        {chartData.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-4">
            <div className="bg-white rounded-lg shadow-sm p-4">
              <div className="text-sm text-gray-600">Total Repositories</div>
              <div className="text-2xl font-bold text-gray-900">
                {data.length}
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-4">
              <div className="text-sm text-gray-600">Max Contributors</div>
              <div className="text-2xl font-bold text-gray-900">
                {Math.max(...data.map((d) => d.contributorCount))}
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-4">
              <div className="text-sm text-gray-600">Avg Contributors</div>
              <div className="text-2xl font-bold text-gray-900">
                {Math.round(
                  data.reduce((sum, d) => sum + d.contributorCount, 0) / data.length
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
