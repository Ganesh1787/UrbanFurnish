import { Link } from 'react-router-dom';
import Navigation from './Navigation';
import PageHistory from './PageHistory';
import './WorkspacePage.css';

export default function WorkspacePage({ title, layout = 'table', actions, children }) {
    return (
        <>
            <Navigation />
            <main className={`workspace-page workspace-page--${layout}`}>
                <PageHistory />
                <header className="workspace-page__header">
                    <h1>{title}</h1>
                    {actions}
                </header>
                <div className="workspace-page__body">{children}</div>
            </main>
        </>
    );
}

export function WorkspaceTable({ label, children }) {
    return (
        <div className="workspace-table" role="region" aria-label={label} tabIndex={0}>
            <table>{children}</table>
        </div>
    );
}

export function WorkspaceLinks({ label, links }) {
    return (
        <nav className="workspace-links" aria-label={label}>
            <ul>
                {links.map(([text, to]) => (
                    <li key={to}>
                        <Link to={to}>{text}</Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
