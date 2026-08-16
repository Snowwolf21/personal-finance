import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <div className="card max-w-md w-full p-8 flex flex-col items-center gap-4">
        <span className="text-4xl font-extrabold text-grey-900">404</span>
        <h1 className="text-l font-bold text-grey-900">Page Not Found</h1>
        <p className="text-s text-grey-500">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link href="/" className="btn btn-primary mt-2">
          Back to Overview
        </Link>
      </div>
    </div>
  );
}
