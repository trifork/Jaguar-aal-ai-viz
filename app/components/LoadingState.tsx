// T011: Loading indicator component

export default function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
      <p className="mt-4 text-gray-600">Loading Trifork repositories...</p>
      <p className="mt-2 text-sm text-gray-500">
        Fetching data from GitHub API
      </p>
    </div>
  );
}
