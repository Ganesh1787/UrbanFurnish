import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Redirect, Route } from 'react-router-dom';
import ApiCustomerService, { forgetUser, homeForRole, rememberUser } from '../services/customer/ApiCustomerService';

function signedIn() {
    return window.localStorage.getItem('status') === 'true';
}

function AdminAccess({ children }) {
    const [access, setAccess] = useState(() => signedIn() ? { status: 'checking' } : { status: 'guest' });

    useEffect(() => {
        let version = 0;

        async function verifySession() {
            const current = ++version;
            if (!signedIn()) {
                setAccess({ status: 'guest' });
                return;
            }

            setAccess({ status: 'checking' });
            try {
                const { data } = await ApiCustomerService.getSession();
                if (current !== version) return;
                const user = data.result;
                if (!signedIn() || !user?.role) {
                    setAccess({ status: 'guest' });
                    return;
                }
                rememberUser(user);
                setAccess({ status: 'verified', role: user.role });
            } catch (error) {
                if (current !== version) return;
                if (error.response?.status === 401) {
                    forgetUser();
                    setAccess({ status: 'guest' });
                } else {
                    setAccess({ status: 'unavailable' });
                }
            }
        }

        function onStorage(event) {
            if (event.key === 'status' || event.key === 'user_id' || event.key === null) verifySession();
        }

        function onPageHide(event) {
            if (!event.persisted) return;
            version += 1;
            flushSync(() => setAccess({ status: 'checking' }));
        }

        function onPageShow(event) {
            if (event.persisted) verifySession();
        }

        verifySession();
        window.addEventListener('storage', onStorage);
        window.addEventListener('pagehide', onPageHide);
        window.addEventListener('pageshow', onPageShow);
        return () => {
            version += 1;
            window.removeEventListener('storage', onStorage);
            window.removeEventListener('pagehide', onPageHide);
            window.removeEventListener('pageshow', onPageShow);
        };
    }, []);

    if (access.status === 'checking') return <p className="container py-4" role="status">Checking administrator access…</p>;
    if (access.status === 'unavailable') return <Redirect to={{ pathname: '/login', state: { notice: 'Could not verify your session. Sign in again.' } }} />;
    if (access.status === 'guest') return <Redirect to="/login" />;
    if (access.role !== 'ADMIN') return <Redirect to={homeForRole(access.role)} />;
    return children;
}

export default function AdminRoute({ component: Screen, ...route }) {
    return <Route {...route} render={props => (
        <AdminAccess key={props.location.key ?? props.location.pathname}>
            <Screen {...props} />
        </AdminAccess>
    )} />;
}
