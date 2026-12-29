import { Link } from 'react-router-dom';
import Navigation from './Navigation';
import './WorkspacePage.css';

export default function WorkspacePage({ title, layout = 'table', children }) {
    return (
        <>
            <Navigation />
            <main className={`workspace-page workspace-page--${layout}`}>
                <header className="workspace-page__header">
                    <h1>{title}</h1>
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
                        <Link to={to}>{text}<span aria-hidden="true">→</span></Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
