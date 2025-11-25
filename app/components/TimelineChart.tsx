// T026, T034: Timeline chart component using Nivo Line chart

'use client';

import { ResponsiveLine } from '@nivo/line';
import type { MonthlyCommitData } from '../types/github';

interface Props {
  data: MonthlyCommitData[];
  repositoryName: string;
  onClose: () => void;
}

export default function TimelineChart({ data, repositoryName, onClose }: Props) {
  // Transform data into Nivo format
  const chartData = [
    {
      id: 'commits',
      data: data.map((d) => ({
        x: d.month,
        y: d.commits,
      })),
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header with back button */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Commit Timeline: {repositoryName}
            </h1>
            <p className="text-gray-600">
              Showing {data.reduce((sum, d) => sum + d.commits, 0)} commits across{' '}
              {data.length} months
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
        <div className="bg-white rounded-lg shadow-md p-6" style={{ height: '500px' }}>
          {data.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-gray-500">No commit data available</p>
            </div>
          ) : (
            <ResponsiveLine
              data={chartData}
              margin={{ top: 50, right: 110, bottom: 70, left: 60 }}
              xScale={{ type: 'point' }}
              yScale={{
                type: 'linear',
                min: 0,
                max: 'auto',
                stacked: false,
              }}
              curve="monotoneX"
              axisTop={null}
              axisRight={null}
              axisBottom={{
                tickSize: 5,
                tickPadding: 5,
                tickRotation: -45,
                legend: 'Month',
                legendOffset: 60,
                legendPosition: 'middle',
              }}
              axisLeft={{
                tickSize: 5,
                tickPadding: 5,
                tickRotation: 0,
                legend: 'Commits',
                legendOffset: -45,
                legendPosition: 'middle',
              }}
              colors={{ scheme: 'category10' }}
              pointSize={8}
              pointColor={{ theme: 'background' }}
              pointBorderWidth={2}
              pointBorderColor={{ from: 'serieColor' }}
              pointLabelYOffset={-12}
              enableArea={true}
              areaOpacity={0.1}
              useMesh={true}
              legends={[
                {
                  anchor: 'bottom-right',
                  direction: 'column',
                  justify: false,
                  translateX: 100,
                  translateY: 0,
                  itemsSpacing: 0,
                  itemDirection: 'left-to-right',
                  itemWidth: 80,
                  itemHeight: 20,
                  itemOpacity: 0.75,
                  symbolSize: 12,
                  symbolShape: 'circle',
                  symbolBorderColor: 'rgba(0, 0, 0, .5)',
                  effects: [
                    {
                      on: 'hover',
                      style: {
                        itemBackground: 'rgba(0, 0, 0, .03)',
                        itemOpacity: 1,
                      },
                    },
                  ],
                },
              ]}
              tooltip={({ point }) => (
                <div className="bg-white p-3 shadow-lg rounded border border-gray-200">
                  <div className="font-semibold text-gray-900">{point.data.xFormatted}</div>
                  <div className="text-sm text-gray-600">
                    {point.data.yFormatted} commits
                  </div>
                </div>
              )}
            />
          )}
        </div>

        {/* Summary Stats */}
        {data.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-4">
            <div className="bg-white rounded-lg shadow-sm p-4">
              <div className="text-sm text-gray-600">Total Commits</div>
              <div className="text-2xl font-bold text-gray-900">
                {data.reduce((sum, d) => sum + d.commits, 0)}
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-4">
              <div className="text-sm text-gray-600">Peak Month</div>
              <div className="text-2xl font-bold text-gray-900">
                {Math.max(...data.map((d) => d.commits))} commits
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-4">
              <div className="text-sm text-gray-600">Avg per Month</div>
              <div className="text-2xl font-bold text-gray-900">
                {Math.round(
                  data.reduce((sum, d) => sum + d.commits, 0) / data.length
                )}{' '}
                commits
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
