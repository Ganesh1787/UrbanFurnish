import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import './PageHistory.css';

const PageHistoryContext = createContext({ back: false, forward: false });

export function PageHistoryProvider({ children }) {
    const history = useHistory();
    const location = useLocation();
    const previousPath = useRef(location.pathname);
    const navigation = window.navigation;
    const [available, setAvailable] = useState(() => ({
        back: Boolean(navigation?.canGoBack),
        forward: Boolean(navigation?.canGoForward),
    }));

    useLayoutEffect(() => {
        const changedPage = previousPath.current !== location.pathname;
        previousPath.current = location.pathname;
        if (changedPage && history.action !== 'POP' && !location.hash) {
            window.scrollTo(0, 0);
        }
    }, [history, location]);

    useEffect(() => {
        if (navigation) {
            const sync = () => setAvailable({ back: navigation.canGoBack, forward: navigation.canGoForward });
            navigation.addEventListener('currententrychange', sync);
            sync();
            return () => navigation.removeEventListener('currententrychange', sync);
        }

        let entries = [history.location.key];
        let index = 0;
        return history.listen((location, action) => {
            if (action === 'PUSH') {
                entries = [...entries.slice(0, index + 1), location.key];
                index += 1;
            } else if (action === 'REPLACE') {
                entries[index] = location.key;
            } else {
                const previous = entries.indexOf(location.key);
                if (previous >= 0) index = previous;
                else {
                    entries = [location.key];
                    index = 0;
                }
            }
            setAvailable({ back: index > 0, forward: index < entries.length - 1 });
        });
    }, [history, navigation]);

    return <PageHistoryContext.Provider value={available}>{children}</PageHistoryContext.Provider>;
}

export default function PageHistory() {
    const history = useHistory();
    const { back, forward } = useContext(PageHistoryContext);

    return (
        <nav className="page-history" aria-label="Page history">
            <button type="button" disabled={!back} aria-label="Go back" title="Go back" onClick={() => history.goBack()}>
                <FontAwesomeIcon icon={faChevronLeft} aria-hidden="true" />
            </button>
            <button type="button" disabled={!forward} aria-label="Go forward" title="Go forward" onClick={() => history.goForward()}>
                <FontAwesomeIcon icon={faChevronRight} aria-hidden="true" />
            </button>
        </nav>
    );
}
