// T013, T016, T017, T018, T022, T031: Nivo scatter plot for activity clustering

'use client';

import { ResponsiveScatterPlot } from '@nivo/scatterplot';
import type { ActivityCluster, Repository } from '../types/github';

interface Props {
  clusters: ActivityCluster[];
  onRepositoryClick?: (repo: Repository) => void;
}

export default function ActivityCluster({ clusters, onRepositoryClick }: Props) {
  // Transform clusters into Nivo data format
  const data = clusters.map((cluster) => ({
    id: cluster.level,
    data: cluster.repositories.map((repo) => ({
      x: repo.daysSinceLastPush,
      y: repo.popularityScore,
      repoName: repo.name,
      fullName: repo.full_name,
      language: repo.language || 'Unknown',
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      url: repo.html_url,
      description: repo.description || 'No description',
      repository: repo, // Store full repo object for click handler
    })),
  }));

  return (
    <div className="bg-white rounded-lg shadow-md p-6" style={{ height: '600px' }}>
      <ResponsiveScatterPlot
        data={data}
        margin={{ top: 60, right: 140, bottom: 70, left: 90 }}
        xScale={{ type: 'linear', min: 0, max: 'auto' }}
        xFormat=">-.0f"
        yScale={{ type: 'linear', min: 0, max: 'auto' }}
        yFormat=">-.0f"
        blendMode="multiply"
        colors={clusters.map((c) => c.color)}
        axisTop={null}
        axisRight={null}
        axisBottom={{
          tickSize: 5,
          tickPadding: 5,
          tickRotation: 0,
          legend: 'Days Since Last Push',
          legendPosition: 'middle',
          legendOffset: 46,
        }}
        axisLeft={{
          tickSize: 5,
          tickPadding: 5,
          tickRotation: 0,
          legend: 'Popularity Score (Stars + Forks × 2)',
          legendPosition: 'middle',
          legendOffset: -60,
        }}
        legends={[
          {
            anchor: 'bottom-right',
            direction: 'column',
            justify: false,
            translateX: 130,
            translateY: 0,
            itemWidth: 100,
            itemHeight: 12,
            itemsSpacing: 5,
            itemDirection: 'left-to-right',
            symbolSize: 12,
            symbolShape: 'circle',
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
        nodeSize={10}
        tooltip={({ node }) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const data = node.data as any;
          return (
            <div className="bg-white p-3 shadow-lg rounded border border-gray-200 max-w-xs">
              <div className="font-bold text-gray-900 mb-1">{data.repoName}</div>
              <div className="text-sm text-gray-600 mb-2">{data.fullName}</div>
              {data.description && (
                <div className="text-xs text-gray-500 mb-2 line-clamp-2">
                  {data.description}
                </div>
              )}
              <div className="text-xs text-gray-700 space-y-1">
                <div>
                  <span className="font-semibold">Language:</span> {data.language}
                </div>
                <div>
                  <span className="font-semibold">Stars:</span> {data.stars} |{' '}
                  <span className="font-semibold">Forks:</span> {data.forks}
                </div>
                <div>
                  <span className="font-semibold">Last push:</span> {Math.round(data.x)} days ago
                </div>
              </div>
              {onRepositoryClick && (
                <div className="text-xs text-blue-600 mt-2 font-semibold">
                  Click to view commit timeline
                </div>
              )}
              <a
                href={data.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 text-xs mt-2 inline-block"
                onClick={(e) => e.stopPropagation()}
              >
                View on GitHub →
              </a>
            </div>
          );
        }}
        useMesh={true}
        animate={true}
        motionConfig="gentle"
        onClick={(node) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const data = node.data as any;
          if (onRepositoryClick && data.repository) {
            onRepositoryClick(data.repository);
          }
        }}
      />
    </div>
  );
}
