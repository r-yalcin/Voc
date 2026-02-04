import Link from 'next/link';

export function Footer() {
    return (
        <footer className="w-full border-t border-surface-border py-6 mt-auto">
            <div className="container-app">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-text-muted text-center sm:text-left">
                        <span className="font-medium text-text-secondary">LUXICON</span>
                        {' — '}
                        a{' '}
                        <Link
                            href="https://ray-group.eu"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-accent-primary hover:underline"
                        >
                            RAY Group
                        </Link>
                        {' '}
                        project.
                    </p>
                    <p className="text-xs text-text-tertiary">
                        Verantwortlich: Rezan Yalçin
                    </p>
                </div>
            </div>
        </footer>
    );
}
