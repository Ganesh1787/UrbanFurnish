import { createContext, useContext, useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';

const SiteHistory = createContext({ back: false, forward: false });

export function SiteHistoryProvider({ children }) {
    const history = useHistory();
    const navigation = window.navigation;
    const [available, setAvailable] = useState(() => ({
        back: Boolean(navigation?.canGoBack),
        forward: Boolean(navigation?.canGoForward),
    }));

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

    return <SiteHistory.Provider value={available}>{children}</SiteHistory.Provider>;
}

export default function SiteHistoryControls() {
    const history = useHistory();
    const { back, forward } = useContext(SiteHistory);

    return (
        <div className="site-nav__history" role="group" aria-label="Page history">
            <button type="button" className="site-nav__control" aria-label="Go back" title="Go back"
                disabled={!back} onClick={() => history.goBack()}>
                <FontAwesomeIcon icon={faChevronLeft} aria-hidden="true" />
            </button>
            <button type="button" className="site-nav__control" aria-label="Go forward" title="Go forward"
                disabled={!forward} onClick={() => history.goForward()}>
                <FontAwesomeIcon icon={faChevronRight} aria-hidden="true" />
            </button>
        </div>
    );
}
