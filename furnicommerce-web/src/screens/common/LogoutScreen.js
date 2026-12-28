import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import ApiCustomerService, { forgetUser } from '../../services/customer/ApiCustomerService';

export default function LogoutScreen() {
  const history = useHistory();
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    ApiCustomerService.logout()
      .then(() => {
        if (active) {
          forgetUser();
          history.replace('/home');
        }
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => { active = false; };
  }, [attempt, history]);

  function retry() {
    setFailed(false);
    setAttempt(previous => previous + 1);
  }

  if (failed) {
    return (
      <main className="container py-4">
        <p role="alert">Could not sign out. Please try again.</p>
        <button type="button" className="btn btn-primary" onClick={retry}>Retry</button>
      </main>
    );
  }

  return <p className="container py-4" role="status">Signing out…</p>;
}
